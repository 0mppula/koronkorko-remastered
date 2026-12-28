# 02 Next.js 16 and React 19

- Branch: `chore/next-16-upgrade` (from an up-to-date `epic/super-app`, PR into it) · Size: L
- Depends on: 01 · Can run alongside: 03
- Status: not started

Part of the [shared design](00-epic.md). It comes before every feature, because 14.2.35 still has 26
open advisories and later plans write code for Next 16.

## Goal

The app runs Next.js 16.5.3 and React 19 with no open advisories in Next.js or in the sign-in
library. It looks and works as before.

## Decisions

- **Straight to 16.5.3**, pinned exactly. npm's advisory list has none for it (checked 2026-12-28).
- **`next-auth` 4.24.7 → 4.24.15 is part of this.** The installed version has 4 advisories. One of
  them, sign-in cookies that are not bound to a provider, fits an app with two providers.
- **ESLint 9, not 10.** Three plugins of `eslint-config-next` don't accept ESLint 10 yet. ESLint 9
  no longer gets updates, but it only runs on developer machines and in CI.
- **The lint rules stay the same.** The React Compiler rules that version 16 turns on are switched
  off.
- **Accepted:** every page loads about 60 kB more JavaScript (landing page 283 → 343 kB,
  compressed). It comes from the newer libraries. Plan 06 wins part of it back.
- **Accepted:** the oldest supported browsers become Chrome, Edge and Firefox 111 and Safari 16.4.

## Scope

The packages below, the changes they force in the code, lint and typecheck commands, `README.md` and
`AGENTS.md`.

## Out of scope

- axios, zod 4, Prisma, Tailwind 4, Recharts 3. After this plan `npm audit` still lists findings,
  among them axios and zod. They need a separate decision.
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
   must match `/Cannot update a component/`, because React 19 dropped the "Warning: " in front.
9. `tsconfig.json`: run `npm run build` once. Next rewrites the file; format it with Prettier and
   commit it.
10. `app/api/dividend-yield-calculations/route.test.ts`: the mocked `cookies` becomes async.
11. `README.md` (versions, lint and typecheck commands) and `AGENTS.md` (stack, commands, and the
    rule "`params`, `searchParams`, `cookies()` and `headers()` are promises: await them").

`.github/workflows/ci.yml` doesn't change; Node 24 is new enough (20.9 is the minimum).

No new texts and no new environment variables.

## Test cases

No new unit tests. The existing ones are the safety net: note the numbers before you start and
compare. In a trial of these steps they were the same as before: 1,606 passed, 8 expected failures,
6 lint warnings.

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

## Manual steps for the owner

Before merging, check that the Vercel project uses Node 20.9 or newer (24 matches CI). These parts
could not be tried without real accounts, so check them on the preview, or straight after the
release if the sign-in providers don't accept the preview address:

- Sign in with Google and with GitHub.
- Save, change, rename, open and delete a calculation, and change a preference.
- Open the premium window, a payment page and the billing portal. Make one payment in Stripe's test
  mode and see that the plan changes.
- Look at the site in Safari and on a phone.

## How to roll back

Promote the previous deployment in Vercel, then revert the merge commit. The database and the
environment variables don't change. Session cookies of both `next-auth` versions can be read by each
other, so nobody is signed out.

## Open questions

None.
