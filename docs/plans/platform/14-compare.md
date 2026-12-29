# 14 Compare results

- Branch: `feature/compare` (from an up-to-date `epic/super-app`, PR into it) · Size: L
- Depends on: 08, 09, 11, 13 · Can run alongside: 16
- Status: not started

Uses the rows of point 11 of the [shared design](00-epic.md).

## Goal

A user puts two to four results of the same calculator side by side: "What if the rate is 4% instead
of 3%?"

## Decisions

- **Pin a result, change the form, calculate again.** No second form on the page.
- **Saved calculations can be added too.**
- **2 results free, 4 with premium.** The limit is only in the browser; that is accepted.
- **Kept in memory only.** Leaving the calculator forgets the comparison. Results worth keeping can
  be saved.
- **No winner.** The table shows values, never which one is better. In aviation that would be
  advice.

## Scope

An action, a table, a chart where a series over time exists.

## Out of scope

- Comparing different calculators, sharing or saving a comparison, differences in percent.

## First: a bug

With 0% interest, `lib/createCounpoundInterestChartData.ts` divides by zero and every row of the
chart gets `NaN`. The report itself is right. Write the failing test, then use `PMT * n * (i / 12)`
for the series when the rate is 0. Expected for 1,000 plus 100 a month over 12 months at 0%: 2,200,
with 0 interest in every row.

## Design

`hooks/useComparison.ts`, a Zustand store without `persist`:

```ts
{
	calculatorId: CalculatorId | null;
	items: {
		id: string;
		name: string;
		formData: unknown;
	}
	[];
}
```

Only inputs are kept. Results are calculated again when shown, so that units, currency and language
are always the current ones.

- "Add to comparison" in the actions menu (09), enabled when there is a report. The name is the
  saved name, or "Result 1", "Result 2".
- Items of another calculator are cleared when the first one is added.
- `ComparisonSection` stands below the report and appears with the first item. With one item it
  shows a line about what to do next.
- "Add a saved calculation" lists the calculator's saves (the list is already loaded).
- For a saved record with invalid values: a toast, not added.

**Table:** one column per result, one row per row id, in the order of the first result that has it.
A missing row shows "–". Rows that differ are marked with a dot and the text "differs" for screen
readers, not with colour alone. Rows of type `hidden` are shown. `ReportTable` data isn't compared.

- The formulas and schemas are loaded per area on demand (`lib/calculators/<area>.ts`, a map from
  `CalculatorId` to `calculate`, schema and unit fields).
- At 320 px the table scrolls sideways with the label column fixed. Each column has "Remove" and,
  except in the first, "Open in the form".

**Chart:** for compound interest, and later the financial plan and the loan: one line per result for
the balance. The lines have different dash patterns as well as colours. It is loaded on demand. Pass
the lines as an array: with React 19, Recharts 2 leaves out parts inside a fragment (`<>…</>`).

**Limit:** `comparedResults` (11). At the limit the item stays enabled and opens the limit window.

## Texts

In `common`: `compare` "Compare", `addToComparison` "Add to comparison", `comparisonHint` "Change
the values and calculate again, then add the new result.", `resultNumber` "Result {number}",
`differs` "differs", `addSavedCalculation` "Add a saved calculation", `openInForm` "Open in the
form", `removeFromComparison` "Remove {name}", `clearComparison` "Clear comparison". In `premium`:
`limitCompare` "The free plan compares {limit} results. Premium compares {premiumLimit}.";
`features.compareFour`.

## Files to create or change

1. `lib/createCounpoundInterestChartData.ts` with test.
2. `lib/compareRows.ts` (`alignRows(rowsPerResult)`) with tests.
3. `lib/calculators/<area>.ts`, `hooks/useComparison.ts`.
4. `components/Compare/` and the menu item in `components/Form/actions/`.
5. `constants/data.ts` (`plans[].features`), messages in every language, `AGENTS.md`.

## Test cases

- `alignRows`: `[a, b, c]` and `[a, c, d]` give a, b, c, d with a gap for b in the second and for d
  in the first.
- Rows with the same id and a different label ("Headwind", "Tailwind"): one line, with the first
  label and the second one shown in its cell.
- Equal text is not marked; `1,000.00` and `1,000.01` are.
- 0% interest: no `NaN` in any row of the chart data.
- `Record<CalculatorId, …>`: a calculator without an entry is a type error.

## Acceptance criteria

- Compound interest with 3% and 4%: the rate and the results are marked, the starting balance isn't,
  and the chart has two lines.
- Change the currency or the units while comparing: every column changes.
- Heading with and without deviation: "–" where there is no compass heading.
- Free: the third result opens the limit window. Premium: a fifth is refused with a toast.
- It works with the keyboard and at 320 px.

## Open questions

None.
