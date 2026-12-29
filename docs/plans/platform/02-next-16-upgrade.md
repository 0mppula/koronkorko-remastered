# 02 Next.js 16 and React 19

- Branch: `chore/next-16-upgrade` (from an up-to-date `epic/super-app`, one PR into it and one into
  `master`) · Size: L
- Depends on: 01 · Can run alongside: 03
- Status: done, live since 2026-12-28. The steps for the owner below are open

Part of the [shared design](00-epic.md). It comes before every feature, because 14.2.35 has 26 open
advisories and later plans write code for Next 16.

## Goal

The app runs Next.js 16.5.3 and React 19 with no open advisories in Next.js or in the sign-in
library. It looks and works as before.

## Decisions

- **Straight to 16.5.3**, pinned exactly. npm's advisory list has none for it (checked 2026-12-28).
- **`next-auth` 4.24.7 → 4.24.15 is part of this.** The installed version has 4 advisories. One of
  them, sign-in cookies that are not bound to a provider, fits an app with two providers.
- **It also repairs signing in with GitHub.** GitHub now adds the field `iss` to its answer
  (RFC 9207), and every `next-auth` before 4.24.14 rejects that. The person lands on the front page,
  signed out and without a message. Tried with a stand-in for GitHub: 4.24.7 fails, 4.24.15 works.
- **ESLint 9, not 10.** Three plugins of `eslint-config-next` don't accept ESLint 10 yet. ESLint 9
  no longer gets updates, but it only runs on developer machines and in CI.
- **The lint rules stay the same.** The React Compiler rules that version 16 turns on are switched
  off. One warning is new: `no-location-assign-relative-destination`.
- **Accepted:** every page loads about 60 kB more JavaScript (landing page 283 → 343 kB,
  compressed). It comes from the newer libraries. Plan 06 wins part of it back.
- **Accepted:** the oldest supported browsers become Chrome, Edge and Firefox 111 and Safari 16.4.

## Scope

The packages below, the changes they force in the code, lint and typecheck commands, `README.md` and
`AGENTS.md`.

## Out of scope

- axios, zod 4, Prisma, Tailwind 4, Recharts 3. After this plan `npm audit` still lists findings,
  among them axios and zod. They need a separate decision.
- `@auth/prisma-adapter`. `npm audit` lists it as critical because of its own copy of `@auth/core`,
  but none of that code is loaded in this app. Version 2.11.3 removes the finding and passed a trial.
- The React Compiler, and any new Next.js feature.

## Packages

Install the runtime packages in one command, because their peer ranges depend on each other.
Warnings during the command are expected; at the end there must be none.

```sh
npm install next@16.5.3 react@^19.3.1 react-dom@^19.3.1 next-auth@^4.24.15 next-themes@^0.4.6 \
  react-hook-form@^7.94.0 recharts@^2.15.4 sonner@^1.7.4 lucide-react@^0.577.0 zustand@^4.5.7 \
  @tanstack/react-query@^5.109.0 @tanstack/react-query-devtools@^5.109.0 \
  @radix-ui/react-avatar@^1.3.7 @radix-ui/react-dialog@^1.3.8 \
  @radix-ui/react-dropdown-menu@^2.3.3 @radix-ui/react-label@^2.1.23 \
  @radix-ui/react-radio-group@^1.5.8 @radix-ui/react-scroll-area@^1.4.7 \
  @radix-ui/react-select@^2.5.3 @radix-ui/react-separator@^1.2.6 @radix-ui/react-slot@^1.5.6 \
  @radix-ui/react-tabs@^1.2.8 @radix-ui/react-tooltip@^1.5.3
npm install -D eslint@^9.39.5 eslint-config-next@16.5.3 @types/react@^19.3.4 @types/react-dom@^19.3.0
```

npm writes a caret for `next` and `eslint-config-next`. Remove both carets, run `npm install` again
and check that `npm ls` exits with 0. No package is new; each stays within its major version except
Next, React, their types and ESLint.

npm keeps a second, optional copy of `@auth/core` (0.34.3) in the lockfile, and `npm audit` then
still lists `next-auth`. Its five entries were removed by hand. `npm install` and `npm ci` leave the
file like that. With npm 10, `npm update`, `npm audit fix` and a newer `@auth/prisma-adapter` bring
the entries back. Don't use `npm audit fix --force`: after `npm audit fix` it puts `next-auth` back
to 4.24.7.

## Files to create or change

One commit per step.

1. `package.json`, `package-lock.json`: the packages above.
2. `next.config.mjs`: `agentRules: false` and `experimental: { agentUpgrade: false }`. **Do this
   before the first `next dev`**, which otherwise adds its own sections to `AGENTS.md`.
3. Async request data: `npx @next/codemod@16.5.3 next-async-request-api . --force`, then Prettier on
   the changed files. It changes 30 files: the 28 `app/api/*/[id]/route.ts`, `app/page.tsx` and
   `i18n/server.ts`.
4. `i18n/server.ts` by hand: remove the comment and the cast the codemod leaves. `getRequestLocale`
   becomes async (`const cookieStore = await cookies()`). Await it in `getValidationTranslator` and
   in `i18n/request.ts`, which the codemod doesn't touch.
5. Types: `app/CalculatorSearch.tsx` gets `useRef<…>(undefined)`. In `hooks/useCalculator.ts` and
   `hooks/useCalculationMutations.ts`, `UseFormReturn<TFormData, any, undefined>` becomes
   `UseFormReturn<TFormData>`.
6. Lint: delete `.eslintrc.json`, set `"lint": "eslint ."` and add `eslint.config.mjs`. It spreads
   `eslint-config-next/core-web-vitals`, removes every `react-hooks/` rule except `rules-of-hooks`
   and `exhaustive-deps`, and ignores `.next/**` and `next-env.d.ts`. Don't use the lint codemod: it
   turns the compiler rules on. Remove the unused `eslint-disable` line in `types/next-auth.d.ts`.
7. `package.json`: `"typecheck": "next typegen && tsc --noEmit"`. `next-env.d.ts` is not in git and
   `next lint` used to create it. Without this change CI fails with 4 errors about the logo images.
8. `app/(calculators)/(finance)/compound-interest-calculator/BreakdownChart.tsx`: the console filter
   must match `/Cannot update a component/`, because React 19 dropped the "Warning: " in front. Its
   `defaultProps` part goes, because React 19 no longer has that warning.
9. `tsconfig.json`: Next rewrites the file during `next typegen` or a build; format it with Prettier
   and commit it.
10. `app/api/dividend-yield-calculations/route.test.ts` and `app/api/auth/subscription/route.test.ts`:
    the mocked `cookies` becomes async.
11. `README.md` (versions, lint and typecheck commands) and `AGENTS.md` (stack, commands, and the
    rule "`params`, `searchParams`, `cookies()` and `headers()` are promises: await them").

Comparing the old and the new build showed three more changes that the update forces:

12. `components/ui/select.tsx`: the `touchend` workaround goes. The new Radix select chooses on
    `click`, which the workaround cancelled, so on a phone no option could be chosen.
13. `components/Nav/HomeLink.tsx` (new), for the logo and the "Calculators" links. Next 16 doesn't
    scroll when a link leads to the page that is already open, so they did nothing on a scrolled
    front page.
14. `next.config.mjs`: `staleTimes: { dynamic: 30 }`. The default is 0 since Next 15, so every click
    on "Back to calculators" waited for the server.

A second look after the release found five more. They are in a branch of their own,
`fix/next-16-follow-up`:

15. `components/ui/select.tsx`: lists close without an animation. The new Radix select keeps a list in
    the page until its animation ends, and for those 0.2 seconds it swallowed Tab and typed digits.
16. `components/ui/sonner.tsx`: `transform-none`. The new sonner lifts messages under the mouse by
    10 px, so two or more of them jumped up and down when the mouse rested on their lower edge.
17. `hooks/useCalculationMutations.ts`: a shared `scope` for changes of saved calculations. The new
    TanStack Query sends changes made offline all at once, so the older value could stay.
18. `next.config.mjs`: `allowedDevOrigins`. Next 16 blocks `next dev` for every address except
    localhost, so a phone in the Wi-Fi showed a page that didn't react.
19. `eslint.config.mjs` and `vitest.config.mts` ignore `.claude/**`. Unlike `next lint`, `eslint .`
    also checks worktrees there.

`.github/workflows/ci.yml` doesn't change; Node 24 is new enough (20.9 is the minimum).

No new texts and no new environment variables.

## Test cases

No new unit tests. The existing ones are the safety net: note the numbers before you start and
compare. They are the same as on `master`: 1,636 passed, 8 expected failures, 6 lint warnings. Two
more expected failures belong to an older bug found on the way (monthly deposits, see the
[roadmap](../00-roadmap.md)).

In a clean folder, in CI order: `npm ci`, `npx prisma generate`, lint, typecheck, format check,
tests, build. `git status` is clean afterwards.

In a browser, against the built app and against `next dev`: calculate in one calculator per area, a
validation message, language, theme and units, the chart and table of compound interest, adding and
removing rows in weight and balance. The console shows no hydration or React warnings.

## Acceptance criteria

- `npm ls next react` shows 16.5.3 and 19.3.x; `npm ls` exits with 0.
- `npm audit` lists nothing for `next` or `next-auth`.
- Lint shows the same 6 warnings as before and no error.
- `next dev` leaves `AGENTS.md` unchanged.
- Every page has the same text in every language as before.

## What looks or works differently

Compared in Chrome: every page in three languages, all calculators, and signing in, saving,
preferences and premium against local stand-ins for GitHub, Google and Stripe. Menus, windows, lists
and forms also in Safari's engine and by touch. These differences stay:

- Six icons are drawn differently. The dumbbell and the coins on the front page are easy to notice.
- On a phone, a list opens on a tap instead of on touch, so a swipe that starts on it scrolls the
  page. A click on the label of a list opens it too.
- Names in messages are shown exactly as typed; before, HTML in a name was applied.
- For an unknown address the browser tab says "Home - KoronKorko". [i18n/11](../i18n/11-language-urls.md)
  adds our own page.
- When a page crashes, Next's error page looks different and has a button to reload.
- The front page asks the server for 56 instead of 28 small previews of linked pages. Together they
  take no more time, but each counts as a request on Vercel. [Plan 06](06-split-by-area.md) removes
  them.
- The build on Vercel no longer stops on lint errors. Only CI checks them.

## Manual steps for the owner

Vercel's Node version is new enough: it built this branch on 2026-12-28 without a change.

**Delete `NEXTAUTH_URL` in the Vercel project, then redeploy.** The old `next-auth` ignored it there,
the new one always uses it, and any value but the address of the page breaks signing in. A
deployment keeps the values it was made with, so it needs the redeploy. To check: every address on
<https://www.koronkorko.com/api/auth/providers> begins with `https://www.koronkorko.com`.

These parts could not be tried without real accounts, so check them on the live site:

- Sign in with Google and with GitHub. A sign-in that was started before the release fails once and
  works the second time.
- Save, change, rename, open and delete a calculation, and change a preference.
- Open the premium window, a payment page and the billing portal.
- Make one test payment on your own computer, with Stripe's test keys and `stripe listen` (see the
  README), and see that the plan changes.
- Look at the site in Safari and on a phone.

## How to roll back

Promote the previous deployment in Vercel, then revert the merge commit. The database and the
environment variables don't change. Session cookies of both `next-auth` versions can be read by each
other, so nobody is signed out. Signing in with GitHub stops working again.

Before the upgrade or the epic goes into `master` later, revert that revert first. Otherwise git
takes the upgrade for merged already and leaves it out, without a conflict. After a rollback Vercel
doesn't publish new deployments by itself until you promote one.

## Open questions

None.
