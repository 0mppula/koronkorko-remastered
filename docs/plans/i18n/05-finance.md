# 05 Finance Calculators

Branch: `feature/i18n-finance` (from an up-to-date `epic/i18n`, after 04). Independent of 06 and 07.

## Goal

Translate the forms and reports of the 12 finance calculators. Info pages are 08, validation
messages and mutation toasts are 09.

## Strings and sources

Per calculator in `app/(calculators)/(finance)/<x>-calculator/`: `Calculator.tsx` (labels,
placeholders, tooltips, select options) and `Report.tsx` (section headers, `ReportGroup` headers,
conditional labels, "/ month"-style suffixes). All are client components (`useTranslations`).
Namespace `finance`, one object per calculator (`finance.compoundInterest.*`).

| Calculator          | Extra sources                                                                                                                                                                                                                                                                                                                       |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| compound interest   | `Breakdown.tsx`, `BreakdownControls.tsx` (tabs "Yearly"/"Monthly", "Chart"/"Table", `.xlsx` column headers, export error toast), `BreakdownTable.tsx`, `BreakdownChart.tsx` (legend, tooltip, axis labels); `durationMultipliers`, `contributionFrequencies`, `depositFrequencies`, `compoundFrequencies` (labels and short labels) |
| annualized return   | —                                                                                                                                                                                                                                                                                                                                   |
| present value       | —                                                                                                                                                                                                                                                                                                                                   |
| investment time     | —                                                                                                                                                                                                                                                                                                                                   |
| break-even point    | —                                                                                                                                                                                                                                                                                                                                   |
| markup              | —                                                                                                                                                                                                                                                                                                                                   |
| event probability   | —                                                                                                                                                                                                                                                                                                                                   |
| P/E ratio           | —                                                                                                                                                                                                                                                                                                                                   |
| dollar cost average | —                                                                                                                                                                                                                                                                                                                                   |
| enterprise value    | —                                                                                                                                                                                                                                                                                                                                   |
| liquidation price   | —                                                                                                                                                                                                                                                                                                                                   |
| dividend yield      | —                                                                                                                                                                                                                                                                                                                                   |

Shared finance sources: `components/Form/ContributionToggleInput.tsx` and `DynamicFormLabel.tsx`
are done in 03 (and `getCurrencyName` was removed there); `lib/utils.ts` label getters
(`getDurationLabel`, `getContributionFrequencyLabel`, `getDepositFrequencyShortLabel`) return
English labels used in reports; components translate by value instead, and getters no longer read
are removed with their tests.

The `.xlsx` file name (`compound-interest-breakdown-yyyy-MM-dd`) stays as it is.

Rough size: ~15–20 strings per `Calculator.tsx`, ~15–25 per `Report.tsx`, ~400 for the category.
If the PR gets too large, split it into compound interest (with its breakdown) and the other 11.

## Approach

- Option lists keep `value`s (stored in calculations); labels by value
  (`finance.options.contributionFrequencies.<value>`). Short labels (`y`, `m`, ...) get their own
  keys.
- Conditional labels (deposits/withdrawals) are separate keys, never concatenated words.
- Numbers stay formatted as today (Decided 2 in `00-epic.md`).

## Files to create or change

1. The 12 calculator folders (`Calculator.tsx`, `Report.tsx`, compound interest breakdown files).
2. `constants/data.ts` (remove English labels no longer read), `lib/utils.ts` + test if a label
   getter changes.
3. `messages/{en,fi,sv}/finance.json`.
4. `docs/plans/i18n/00-epic.md` checklist.

## Completeness check

- `messages/messages.test.ts` passes.
- Each option list in `constants/data.ts` used by finance has a label key for every `value`: a test
  iterates the list.
- Search the touched files for leftover literal text (patterns in 03).
- Manual check in `fi` and `sv`: every finance calculator's form, a calculation, the report, and
  the compound interest chart, table and `.xlsx` export.

## Acceptance criteria

- Forms and reports of all 12 finance calculators follow the selected language; saved calculations
  load unchanged; `en` unchanged.
- Lint, typecheck, format check and tests pass.

## Open questions

None beyond the epic's.
