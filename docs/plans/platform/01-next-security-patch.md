# 01 Next.js security patch

- Branch: `chore/next-security-patch` (from an up-to-date `master`, PR to `master`) · Size: S
- Depends on: nothing · Can run alongside: 03
- Status: done. Live since 2026-12-28 (pull request #59, merged as ff825bd)

First step of the [shared design](00-epic.md). It closes what can be closed without a major upgrade;
[02](02-next-16-upgrade.md) closes the rest.

## Goal

The app runs the last release of Next.js 14, no longer hands out another person's subscription
record, and can no longer be used to send a signed-in user's email address to another website.

## Decisions

- **Version:** `next` 14.1.4 → 14.2.35, pinned exactly, as before. It is the last release of
  version 14. It closes 12 of the 37 published advisories that apply to 14.1.4; 26 apply to 14.2.35
  (one of them is new there). 15.5.31, 16.4.5 and 16.5.3 have none (npm's advisory list, checked on
  2026-12-28).
- **`eslint-config-next` stays at 14.1.4.** Updating it brings in typescript-eslint 8 and with it a
  large, unrelated lint change. 02 replaces the lint setup anyway.
- **No Server Actions any more.** The only one, `getUsersSubscriptionData`, becomes a route handler.
  This fixes the leak below and takes away the way in for five open denial-of-service advisories of
  14.2.35: GHSA-h25m-26qc-wcjf, GHSA-q4gf-8mx6-v5v3, GHSA-8h8q-6873-q5fj, GHSA-m99w-x7hq-7vfj and
  GHSA-p3m5-59mp-jv5r. The last two say that apps without Server Actions are not affected.
- **Only our own payment links** may follow `/auth/callback`. Anything else goes to `/`.
- **Tests are wanted here.** `AGENTS.md` says that Stripe and auth flows are not tested unless
  asked. This plan asks for the tests listed below, and only for those.

## The two problems in part B

1. **Subscription leak.** `getUsersSubscriptionData` (`app/actions/subscription.ts`) has a check for
   signed-out callers that does nothing (`null;`). The query then runs with `userId: undefined`.
   Prisma drops undefined filters, so the caller gets the first subscription in the database: its
   ids, plan, period and dates (no name, email or payment details). The app itself only calls it
   when signed in, but a Server Action can be called by anyone.
2. **Open redirect.** `app/auth/callback/Body.tsx` sends a signed-in user to
   `callbackUrl + '?prefilled_email=' + email`, with `callbackUrl` straight from the address bar. A
   link such as `/auth/callback?callbackUrl=https://attacker.example/collect` therefore sends the
   person's email address to a stranger's website. A `javascript:` link is worse: it runs a script
   inside the app as the signed-in person.

Both were reproduced: the first with Prisma's real query engine against an empty test server, the
second in a headless browser against a local production build.

## Scope

- Part A: `next` in `package.json` and `package-lock.json`, and the reason why the manifest is English
  only, which the update made untrue.
- Part B: a route handler instead of the Server Action, and a check of the payment link.

## Out of scope

- Next.js 15 or 16, React 19, ESLint 9: [02](02-next-16-upgrade.md).
- Stripe products, prices, payment links and the webhook. Nothing changes there.
- Returning to the same page after signing in.

## Design of part B

**`GET /api/auth/subscription`** (`app/api/auth/subscription/route.ts`), in the style of
`app/api/auth/route.ts`:

- Signed out, or a session without a user id: 401 with `t('notAuthorized')`, and no query.
- Otherwise
  `db.subscription.findUnique({ where: { userId }, select: { plan: true, period: true } })`
  (`userId` is unique in the schema), answered as `{ data }`. `data` is `null` without a
  subscription.
- Any other error: 500 with `t('somethingWentWrong')`.

**Client:** `getSubscription(sessionStatus)` in `lib/queryFns/auth.ts`, built like `getUser`
(returns `null` unless authenticated, same no-cache headers). Its result type is
`UserSubscription = Pick<Subscription, 'plan' | 'period'>`. `components/Nav/PremiumModal.tsx` uses
it in the existing query; it only reads `subData?.period`.

**Payment link** (`lib/paymentLinks.ts`):

```ts
// The Stripe payment page with the email filled in, or null when the link isn't one of ours or
// there is no email (the Stripe webhook finds the user by email).
export const createPaymentUrl = (
	paymentLink: string | null | undefined,
	email: string | null | undefined,
	allowedLinks: readonly (string | undefined)[] = plans.map((plan) => plan.paymentLink)
): string | null
```

- The link must be exactly equal to one of the allowed links. Undefined entries never match.
- The email is added with `URLSearchParams`, so addresses with `+` or `&` arrive unchanged (today a
  `+` turns into a space). A link that already has parameters keeps them.
- `Body.tsx`: a signed-in user with a valid link goes to the payment page. Signed out, premium, or
  with any other link or none, the user goes to `/`. Today a missing link leaves an endless spinner,
  and a premium user can end up on the payment page.
- `Body.tsx` waits for the user's email with `isPending`, not with `isLoading`. `isLoading` is false
  while a request is paused, so a short loss of connection would send the user to `/`.
- `PremiumModal.tsx` uses the same helper for its "Get Started" links, with `#` as today when a link
  is not configured.

## Files to create or change

Part A: `package.json`, `package-lock.json`, `app/manifest.ts`, one sentence in `AGENTS.md`.

Part B:

1. `lib/paymentLinks.test.ts`, then `lib/paymentLinks.ts`.
2. `app/api/auth/subscription/route.test.ts`, then `app/api/auth/subscription/route.ts`.
3. `lib/queryFns/auth.ts` (`getSubscription`, `UserSubscription`) and `lib/queryFns/auth.test.ts`.
4. `components/Nav/PremiumModal.tsx`: the new query function and `createPaymentUrl`.
5. `app/auth/callback/Body.tsx`: `createPaymentUrl`.
6. Delete `app/actions/subscription.ts`.
7. `AGENTS.md`: in "Structure" remove `subscription.ts (server action)` and add `paymentLinks.ts` to
   `lib/`; in "Code style" replace the sentence about rare server actions with "There are no server
   actions; use a route handler"; in "Known issues" remove the entry about
   `getUsersSubscriptionData`.

No new texts.

## Test cases

`createPaymentUrl` with the allowed links `https://buy.stripe.com/test_a` and `undefined`:

| Link                                                      | Email             | Result                                                              |
| --------------------------------------------------------- | ----------------- | ------------------------------------------------------------------- |
| `https://buy.stripe.com/test_a`                           | `a@example.com`   | `https://buy.stripe.com/test_a?prefilled_email=a%40example.com`     |
| `https://buy.stripe.com/test_a`                           | `a+b@example.com` | `https://buy.stripe.com/test_a?prefilled_email=a%2Bb%40example.com` |
| `https://attacker.example/collect`                        | any               | `null`                                                              |
| `https://buy.stripe.com.attacker.example/test_a`          | any               | `null`                                                              |
| `https://buy.stripe.com/test_other`                       | any               | `null`                                                              |
| `//attacker.example`, `mailto:a@example.com`, `/`, `''`   | any               | `null`                                                              |
| `null`, `undefined` (also with an undefined allowed link) | any               | `null`                                                              |
| `https://buy.stripe.com/test_a`                           | none              | `null`                                                              |

An allowed link with its own parameters keeps them: `…/test_a?locale=fi` becomes
`…/test_a?locale=fi&prefilled_email=…`. Without the third argument, the links of all three plans are
allowed.

The test file uses `example.com` and `mailto:` instead of the addresses above, because it is public
before the fix is live.

`GET /api/auth/subscription` (mock `getAuthSession`, `db` and `next/headers` as in
`app/api/dividend-yield-calculations/route.test.ts`):

- Signed out: 401, and the database mock was not called.
- A session whose user has no id: 401, and the database mock was not called.
- Signed in: the query has the session's user id in `where`, and the answer is `{ data }`.
- No subscription: `{ data: null }`.
- The database throws: 500 with the translated text.

`getSubscription`: returns `null` without a request unless authenticated; otherwise returns
`data.data` of `/api/auth/subscription`.

## Checks run for part A

In a clean copy with `npm ci`, on 2026-12-27: `npx prisma generate`, lint (the same 6 warnings as
before), typecheck, format check, 1,606 tests passed and 8 expected failures (the known `BUG:`
tests), production build. Against the built app: landing page and one calculator per area answer
200, Finnish and Swedish through the cookie, 401 from the save API when signed out, 404 for an
unknown page. In a headless browser: calculate, a validation message, switching the language,
navigation and search. Not covered: signing in, saving and payments, because they need real
accounts.

## Checks run for part B

On 2026-12-28, each of the three commits in a clean export: lint (the same 6 warnings), typecheck,
format check and tests (1,636 passed at the end, and the 8 known `BUG:` tests). Production build of
the last one.

Production builds of `master` and of the branch side by side in a headless browser, with a real
MongoDB on this computer and local stand-ins for GitHub and Stripe:

- Signed out, the new route answers 401, and the old Server Action returns nothing any more.
- Every kind of foreign link ends on `/`, and scripts don't run. Only the links of the plans open.
- A new customer chooses a plan, signs in, lands on the payment page with their email, pays (a signed
  test event to the webhook) and sees the current plan marked.
- The premium window is identical, pixel by pixel, for a visitor, a free, a premium and a new user.
- With a connection that drops for 3 seconds, the payment page still opens.
- Saving, listing and opening a calculation work.

Four reviewers and four checkers looked at the change. Nobody got past it. They found the `isLoading`
mistake, which is fixed, and four older problems, which are in the [roadmap](../00-roadmap.md) under
"Any time".

`npm ci` with npm 10 refused the first lockfile of part A, because two optional entries were missing.
The lockfile was made again; it installs with npm 10 and with npm 11, which CI uses.

Older Vercel deployments ask for a Vercel login (two were tried), so the old code can't be reached
there.

Not covered: real accounts at GitHub, Google and Stripe.

## Acceptance criteria

- `npm ls next` shows 14.2.35. Lint, typecheck, format check, tests and build pass.
- `grep -r "use server" app lib` finds nothing.
- Signed out, `GET /api/auth/subscription` answers 401.
- Signed in, `/auth/callback?callbackUrl=https://example.com` ends on `/`.
- The premium window looks and works as before for a visitor, a free user and a premium user.

## Manual steps for the owner

On the Vercel preview, or on the live site right after the release if signing in doesn't work there:

- Sign in and open a saved calculation. Save a new one only if the preview has its own database.
- As a premium user, open the premium window: the current plan is marked.
- Signed out, choose a plan and sign in. With a free account, the Stripe page opens with your email
  filled in; close it without paying. With a premium account, you land on the front page.

## Open questions

None.
