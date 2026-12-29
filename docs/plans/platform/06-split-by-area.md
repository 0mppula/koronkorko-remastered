# 06 One file per area, and less to load

- Branch: `chore/split-by-area` (from an up-to-date `epic/super-app`, PR into it) · Size: M
- Depends on: 05 · Can run alongside: 03
- Status: done

Point 20 of the [shared design](00-epic.md). Nothing changes for the user except speed.

## Goal

A crosswind page no longer loads the finance formulas, and work on two areas no longer touches the
same files.

## Decisions

- **Every calculator imports its area's file, not the index.** In a trial on Next 16.5.3 splitting
  the files alone saved almost nothing, because one import from the index pulls every area in.
- **`schemas/index.ts` and `lib/calculatorFns/index.ts` stay** and re-export everything, for tests
  and the server. A lint rule keeps them out of client code.
- **There is no `lib/calculatorFns/shared.ts` yet.** No formula is shared between areas today. Add
  the file when the first one is.
- **The full-screen spinner stops covering pages that are ready.** Today it covers the whole page
  while the session loads, also for visitors.

## Scope

Moving code, changing imports, loading heavy parts on demand, the spinner.

## Out of scope

- Any change to a formula, schema or message.
- Recharts 3, replacing `json-as-xlsx`.

## Design

**Files**

- `schemas/shared.ts` (helpers such as `positiveNumberFieldSchema`, `unitNumberFieldSchema`,
  `emptyToUndefined`, the calculation name), `schemas/finance.ts`, `aviation.ts`, `fitness.ts`,
  `preferences.ts`, and `schemas/index.ts` with only `export * from`. The tests share
  `schemas/testHelpers.ts` (the English translator and the assertion helpers).
- `lib/calculatorFns/finance.ts`, `aviation.ts`, `fitness.ts` and `index.ts`.
- Tests move along: `schemas/<area>.test.ts`, `lib/calculatorFns/<area>.test.ts`.

**Imports in client code:** each `Calculator.tsx` imports from `@/schemas/<area>` and
`@/lib/calculatorFns/<area>`. `SaveCalculationModal` and `RenameCalculationModal` import from
`@/schemas/shared`, `PreferencesModal` from `@/schemas/preferences`. In `types/calculations.ts` the
import becomes `import type`.

**Lint rule** in `eslint.config.mjs`: `no-restricted-imports` for `@/schemas` and
`@/lib/calculatorFns` in `app/**/*.tsx`, `components/**`, `hooks/**` and `schemas/*.ts`. A new area
needs no change to the rule.

**On demand**

- `BreakdownChart` through `next/dynamic` without server rendering, with a placeholder of the same
  height so that the page doesn't jump. If loading fails, a text takes its place; without that the
  whole page would be replaced by an error.
- The cards of the front page get `prefetch={false}`. Next 16 asks for 56 small previews there, and
  they don't make a click faster, because no route has a `loading.tsx`.
- `json-as-xlsx` with `await import('json-as-xlsx')` when the button is pressed
  (`BreakdownControls.tsx`). If loading fails: `toast.error` with the text below.

**Spinner** in `components/providers/UserPreferencesProvider.tsx`: show `LargeSpinner` only while
`isGlobalLoading` is set (saving a calculation or preferences). Not while the session or the user's
data loads. `app/auth/callback/Body.tsx` has its own spinner, which was hidden while the session loaded
because the full-screen one covered it. It now shows until the redirect.

The spinner also blocked clicks that need the session or the stored preferences. These buttons are
`disabled` instead: saving, opening, "Get started" and the spreadsheet while the session loads, and
Preferences until the stored ones have arrived, because saving them earlier would overwrite them.

Because the page is now usable while the stored preferences arrive, one rule is needed: **stored
preferences must not overwrite typed values.** `useCalculator` already converts the form when the
units change, so typed numbers keep their meaning. Check this by hand.

## Texts

- `common.exportFailed`: "The spreadsheet could not be created. Please try again."
- `finance.compoundInterest.chartError`: "The chart could not be loaded. The table shows the same
  numbers."

## Files to create or change

1. The `schemas/` files and tests.
2. The `lib/calculatorFns/` files and tests. Delete `lib/calculatorFns.ts` and its test.
3. The 28 `Calculator.tsx`, the three modals, `types/calculations.ts`.
4. `eslint.config.mjs`.
5. `app/(calculators)/(finance)/compound-interest-calculator/Breakdown.tsx` and
   `BreakdownControls.tsx`, with the text in every language.
6. `UserPreferencesProvider.tsx` and `app/page.tsx` (the cards).
7. `AGENTS.md`, `docs/adding-a-calculator.md`, `docs/plans/_template.md`: the new file names.

Move with `git mv` where possible and in commits of their own, so that the review shows moves and
not new code.

## Test cases

No new behaviour, so no new unit tests. The number of passing tests is the same before and after.
Add nothing to the formulas "while you are there".

Size, as the sum of the compressed JavaScript a page loads first. `next build` prints no sizes, but
writes `.next/diagnostics/route-bundle-stats.json` with the files per page. Measured with gzip on the
commit before this plan and on this one:

| Page              | Before   | After    |
| ----------------- | -------- | -------- |
| Landing page      | 337.3 kB | 328.6 kB |
| Dividend yield    | 343.0 kB | 337.3 kB |
| Crosswind         | 343.2 kB | 341.1 kB |
| One-rep max       | 343.1 kB | 337.3 kB |
| Compound interest | 783.8 kB | 348.0 kB |

The large win is on compound interest, where the chart and spreadsheet libraries now load only when
needed.

## Acceptance criteria

- `git diff -M` shows moved formulas and schemas without changed lines.
- Compound interest loads at least 200 kB less JavaScript before a result is shown.
- An import of `@/schemas` in a `Calculator.tsx` is a lint error.
- Signed in, on a slow connection: the calculator can be used while preferences load. Type a speed
  in knots with km/h stored in the account: the number changes unit and keeps its meaning.
- The chart, the table and the spreadsheet of compound interest work as before.

## Open questions

None.
