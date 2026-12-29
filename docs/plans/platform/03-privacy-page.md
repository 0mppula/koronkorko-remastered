# 03 Privacy page

- Branch: `feature/privacy-page` (from an up-to-date `epic/super-app`, PR into it) · Size: S
- Depends on: nothing · Can run alongside: 01, 02, 04, 05, 06
- Status: done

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
  Web Analytics works without cookies. The sign-in library sets two of them on the first visit, also
  for people who never sign in; the page says so. If a tracking cookie is ever added, this decision
  is no longer valid.
- **No generated legal text.** The page says in plain words what the code does.
- **No address and no email.** The page names the company and its business ID only, and has no section
  about rights (the owner's decisions). The email address is in the footer.

## Scope

`/privacy`, a footer link, a line under the sign-in buttons.

## Out of scope

- Terms of use, consent, download and deletion in the app ([07](07-account-and-consent.md)).
- Legal advice. The owner can have the text checked.

## What the app stores today

Checked against the code and the live site on 2026-12-29.

| What                                                                                                      | Where in the code                                                                                                                        | Why                                                |
| --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| Name, email address and picture from Google or GitHub                                                     | `User`                                                                                                                                   | the account                                        |
| User number and sign-in tokens of the provider                                                            | `Account`                                                                                                                                | signing in                                         |
| Theme, currency, units and language                                                                       | `User.preferences`                                                                                                                       | the same settings on every device                  |
| Saved calculations with their names and dates                                                             | the 28 calculation models and the shared `Calculation`                                                                                   | saving, on request                                 |
| Stripe customer number, plan, period and dates. No card details                                           | `User.customerId`, `User.plan`, `Subscription`                                                                                           | premium                                            |
| Page views, without cookies: address, time, referring page, approximate location, browser, system, device | `Analytics` in `app/layout.tsx`                                                                                                          | seeing which pages are used                        |
| Cookies on the first visit, until the browser closes                                                      | `next-auth` (`csrf-token`, `callback-url`), set by `/api/auth/session`                                                                   | signing in                                         |
| Cookies when signing in: up to 15 minutes, and up to 30 days after the last visit                         | `next-auth` (`state`, `pkce`, `session-token`)                                                                                           | signing in                                         |
| Cookie for the language, one year                                                                         | `NEXT_LOCALE`                                                                                                                            | language                                           |
| In the browser: theme, currency, units, the chosen payment link, the time of the last sign-in check       | `next-themes`, `hooks/useCurrency.ts`, `hooks/useUnits.ts`, `stripePaymentLink` in `components/Nav/PremiumModal.tsx`, `nextauth.message` | settings, paying after signing in, tabs that agree |

What leaves the browser without saving anything:

- The text in the front page search is part of the address (`/?q=…`), so it reaches the server and
  the page statistics. After [09](09-share-links.md) cleans the addresses that analytics gets, change
  `withoutAccount.p2`.
- The email address goes to Stripe when a signed-in user opens the payment page
  (`prefilled_email` in `lib/paymentLinks.ts`).
- The browser loads the profile picture directly from Google or GitHub.
- Vercel runs the code in its region `iad1` (Washington, D.C.), so the page names the United States.
  If the region changes, change `others.items.vercel`.

Heart rate zones and calories burned hold age, heart rate or body weight. The page names them,
because they can count as health data.

## Texts

Namespace `infoPrivacy` (read only by the server, so it is named `info…`). The English text is
`messages/en/infoPrivacy.json`. Its sections, in order: who is responsible, using the calculators
without an account, what is stored when signing in, health-related values, cookies and the browser,
page statistics, why it may be stored, who else handles it, how long. In every language except
English a sentence says that the English text applies if they differ.

The company and the date are not in the messages: they are `company` and `privacyUpdatedAt` in
`constants/data.ts`. `contactEmail` there is for the footer.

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
5. `constants/data.ts`: `company`, `contactEmail`, `privacyUpdatedAt`.
6. `README.md` and `AGENTS.md`: a rule under "Conventions": a change that stores something new about
   a user also updates `infoPrivacy` in every language, and `privacyUpdatedAt`.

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

- [x] The facts: company and business ID, database region
      (AWS, Stockholm, `eu-north-1`), payment records (six years), only Web Analytics is on.
- [ ] Read and approve the English text in the pull request.
