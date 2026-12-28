# 03 Privacy page

- Branch: `feature/privacy-page` (from an up-to-date `epic/super-app`, PR into it) · Size: S
- Depends on: nothing · Can run alongside: 01, 02, 04, 05, 06
- Status: waiting for the facts under "Manual steps for the owner"

Part of the [shared design](00-epic.md). It describes what the app stores **today**. Later plans
that store something new add it to this page in the same pull request.

## Goal

Everyone can read what the app stores, why, where, for how long, and how to get it removed.

## Decisions

- **It comes before every feature that stores more.** The app already stores names, email addresses
  and sign-in tokens, and has no such page.
- **The owner approves the English text before the merge** (default D8). The other languages are
  translated like every other text and say that the English text applies if they differ.
- **No cookie banner.** The app sets only cookies that signing in and the language need, and Vercel
  Web Analytics works without cookies. If a tracking cookie is ever added, this decision is no
  longer valid.
- **No generated legal text.** The page says in plain words what the code does.

## Scope

`/privacy`, a footer link, a line under the sign-in buttons.

## Out of scope

- Terms of use, consent, download and deletion in the app ([07](07-account-and-consent.md)).
- Legal advice. The owner can have the text checked.

## What the app stores today

The implementing agent checks this list against the code before writing, and tells the owner about
differences.

| What                                                            | Where in the code                                                                                                    | Why                                   |
| --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| Name, email address and picture from Google or GitHub           | `User`                                                                                                               | the account                           |
| Sign-in tokens of the provider                                  | `Account`                                                                                                            | signing in                            |
| Theme, currency, units and language                             | `User.preferences`                                                                                                   | the same settings on every device     |
| Saved calculations with their names and dates                   | the 28 calculation models                                                                                            | saving, on request                    |
| Stripe customer number, plan, period and dates. No card details | `User.customerId`, `User.plan`, `Subscription`                                                                       | premium                               |
| Page views, without cookies                                     | `Analytics` in `app/layout.tsx`                                                                                      | seeing which pages are used           |
| Cookies: signing in (up to 30 days), language                   | `next-auth`, `NEXT_LOCALE`                                                                                           | signing in and language               |
| In the browser: theme, currency, units, the chosen payment link | `next-themes`, `hooks/useCurrency.ts`, `hooks/useUnits.ts`, `stripePaymentLink` in `components/Nav/PremiumModal.tsx` | settings, and paying after signing in |

Heart rate zones and calories burned hold age, heart rate or body weight. The page names them,
because they can count as health data.

## Texts

New namespace `infoPrivacy` (read only by the server, so it is named `info…`). Headings and content
in English:

1. **Privacy** · "This page tells what KoronKorko stores about you, why, and what you can do about
   it." and "Last updated: {date}".
2. **Who is responsible** · `[COMPANY]`, `[BUSINESS ID]`, `[ADDRESS]`, `[CONTACT EMAIL]`.
3. **You can use every calculator without an account** · "Nothing you type is sent to us unless you
   save it."
4. **What we store when you sign in** · the rows of the table above, one short sentence each.
5. **Health-related values** · "Saved heart rate zones and calorie calculations contain values such
   as your age, heart rate and body weight. Save them only if you want us to store them."
6. **Why we may store it** · to provide the service you asked for; payment records because
   accounting law requires them; page statistics because we need to know what is used.
7. **Who else handles it** · Vercel (hosting and page statistics), MongoDB (database), Google and
   GitHub (signing in), Stripe (payments). "We don't sell your data and show no advertising."
   Database region: `[REGION]`.
8. **How long** · "Until you delete it, or until your account is deleted. Payment records:
   `[YEARS]`, as accounting law requires."
9. **Your rights** · see, correct, download, delete, object, and complain to the data protection
   authority of your country (in Finland the Office of the Data Protection Ombudsman,
   `https://tietosuoja.fi`). "Write to `[CONTACT EMAIL]`. We answer within one month."
10. In every other language: "This is a translation. If it differs from the English text, the
    English text applies."

Other texts: `footer.links.privacy` "Privacy"; `nav.loginPrivacy` "By signing in you accept that we
store your name, email address and picture. <link>Privacy</link>".

## Files to create or change

1. `messages/<locale>/infoPrivacy.json` in every language; `loadMessages` and `Messages` in
   `i18n/messages.ts`.
2. `app/privacy/page.tsx`: a server component with `generateMetadata`, built from `TypographyH1` and
   `ReportSection`.
3. `components/Footer.tsx/index.tsx`: the link in the bottom part, next to the company name.
   `footerLinks` holds only external addresses, so don't put it there.
4. `components/Nav/LoginModal.tsx`: the line under the buttons, for visitors.
5. `README.md` and `AGENTS.md`: a rule under "Conventions": "A change that stores something new
   about a user also updates `infoPrivacy` in every language."

## Test cases

`messages/messages.test.ts` and `i18n/messages.test.ts` cover the new namespace. Add one test: no
message in `infoPrivacy` contains `[` followed by capital letters, so that a placeholder can't be
released.

## Acceptance criteria

- `/privacy` opens signed out, in every language, at 320 px and with a screen reader's heading list
  in order.
- The footer link is on every page.
- No placeholder is left, and every row of the table above is described.

## Manual steps for the owner

Fill in before the agent starts: company name, business ID, address, contact email, the region of
the database, and how long you keep payment records. Then read and approve the English text in the
pull request. Check in the Vercel dashboard that only Web Analytics is on.

## Open questions

- Is the contact address the one in the footer or a new one? Default: the one in the footer.
