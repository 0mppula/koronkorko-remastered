# 13 Reports as rows

- Branch: `chore/report-rows-<area>` (from an up-to-date `epic/super-app`, PR into it) · Size: L,
  one PR per area
- Depends on: 06 · Can run alongside: any plan that doesn't change the reports of the same area
- Status: not started

Point 11 of the [shared design](00-epic.md). Types and component come from
[05](05-shared-calculations.md).

## Goal

The 28 older reports use the same rows as the new ones, so that comparing, printing and exporting
work for every calculator. Nothing looks different.

## Decisions

- **Three pull requests:** finance, aviation, fitness.
- **Pure functions, tested in Node.** The rows can be tested; the old reports could not.
- **A row's `id` names its meaning, not its label.** Headwind and tailwind share the id `headwind`,
  so that two results line up.
- **Tables become `ReportTable`**, and stay on the page as they look today.
- **Inputs that are missing from a report today get a row that isn't shown** on the page:
  `hidden: true`. Compare, print and export show it. Otherwise two results could differ without a
  visible reason.

## Scope

`lib/reportRows/<area>.ts` with tests, the 28 `Report.tsx`, `hidden` in the row type.

## Out of scope

- New results, new wording, a new look. Bugs found on the way become `BUG:` tests.

## Design

```ts
export const getCrosswindRows = (
	report: CrosswindReportProps,
	{ t, units }: ReportContext<'aviation'>
): ReportRow[]
```

- `ReportContext<TNamespace>` in `types/report.ts`: `t` (the area's translator), `units`,
  `currency`.
- `Report.tsx` keeps `ReportSection`, `ReportRows`, the table if there is one, and
  `CalculatorDisclaimer`.
- `lib/reportRows/index.ts` maps `CalculatorId` to its functions, typed as
  `Record<CalculatorId, …>`, one import per area on demand (`import()`), so that a page loads only
  its own area.
- `number` is the value in the unit or currency that is shown, not rounded. A row with two values in
  one text (wind `270° at 15 kt`) has none.

**Take care of these:**

| Report                                                        | What is special                                                                           |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `annualizedReturn`, `investmentTime`, `presentValue`          | calculate a value in `Report.tsx`; move it into the calculate function first, with a test |
| `compoundInterest`, `dollarCostAverage`                       | the compounding interval is an input that the report doesn't show: a `hidden` row         |
| `timeSpeedDistance`, `runningPace`, `descentPlanning`         | the solved value comes last; its id is the same as when it is an input                    |
| `crosswind`, `glideDistance`                                  | labels depend on the value (headwind or tailwind): one id                                 |
| `weightAndBalance`, `heartRateZones`, `oneRepMax`             | have a table; station rows get the id `station-<index>`, never the name                   |
| `caloriesBurned`, `weightAndBalance` and four finance reports | use `fullWidth`                                                                           |

## Files to create or change

Per area: `lib/reportRows/<area>.ts` and its test, then the `Report.tsx` files. The first pull
request also adds `hidden` and `ReportContext` to `types/report.ts`, `lib/reportRows/index.ts`, and
the rule in `AGENTS.md`.

## Test cases

For every calculator, with the English messages:

- The rows of one realistic report: ids, labels and values in order. Write down the expected texts
  from the page **before** changing it.
- Optional values missing: no `NaN`, `null`, `undefined` or empty value in any row.
- Ids are unique within a report.
- In a second unit (aviation, fitness) or in yen (finance): `value` and `number` belong together.

## Acceptance criteria

- Before and after, the visible text of every report is the same for three sets of inputs per
  calculator. Compare the text of the page (`document.querySelector('main').innerText`), in English
  and one other language.
- `grep -rn "ReportGroup" app` finds nothing after the third pull request.
- Every page loads no JavaScript of another area.

## Open questions

None.
