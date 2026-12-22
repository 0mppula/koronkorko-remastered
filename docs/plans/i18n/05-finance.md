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
are done in 03 (and `getCurrencyName` was removed there). The `lib/utils.ts` label getters
(`getDurationLabel`, `getContributionFrequencyLabel`, `getDepositFrequencyShortLabel`) returned
English labels; they are replaced by option lookups (Decided 1).

The `.xlsx` file name (`compound-interest-breakdown-yyyy-MM-dd`) stays as it is; the sheet name is
translated (Excel allows at most 31 characters: `fi` 24, `sv` 25).

Size: about 150 `en` keys (compound interest with its breakdown 38, options 24), one PR (Decided 5).

## Approach

- Namespace `finance`: one object per calculator id (`finance.compoundInterest.*`), plus
  `finance.options.*` and `finance.notAvailable` ("N/A", only finance uses it). Components use
  `useTranslations('finance')`; `common.deposit` is reused for the "Deposit" label (dollar cost
  average form, compound interest table and `.xlsx`).
- Option lists keep their `value`s (stored in calculations) and get a camelCase `id`; `label` and
  `shortLabel` are removed. Selects show `options.<list>.<id>`; keys and values of `SelectItem`
  stay as before.
- Values inside labels are ICU arguments with whole-phrase keys per option:
  `options.durationValues.<id>` (`{duration} Years`), `options.contributionAmounts.<id>` and
  `options.depositAmounts.<id>` (`{amount}/m`), `totalReturnAmount`/`contributionMarginAmount`
  (`Total Return {symbol}`), `yearNumber`/`monthNumber` (`Year {year}`) and `chartTooltipValue`
  (`{name}: {value}`). Conditional labels (deposits/withdrawals) are separate keys.
- Arguments are passed as the strings the code formatted before (`formatCurrency`,
  `formatNumber(…, 2)`, `toFixed(2)`, `String(month)`), so numbers look as today (Decided 2 in
  `00-epic.md`) and ICU adds no grouping ("Month 2400"). The duration always has 2 decimals, so
  `en`, `fi` and `sv` always use the plural form ("1,00 vuotta"); no ICU plural is needed.
- `BreakdownControls` uses `t` in a `useEffect`, so `t` is in its dependencies (no new lint
  warning).

## Decided

1. **Lookups with fallback:** `getDurationMultiplier`, `getContributionFrequency` and
   `getDepositFrequency` (`lib/utils.ts`) return the matching option, falling back to years,
   annually and yearly for values outside the lists (schemas accept any positive number), as the
   old getters did. Keys are typed without casts. Only change: an unknown distribution frequency
   shows "Annually" instead of "y".
2. **Ids on all four lists:** `durationMultipliers` (`years`, `quarters`, `months`),
   `contributionFrequencies` (`annually`, `semiAnnually`, `quarterly`, `monthly`),
   `depositFrequencies` (`weekly`, `monthly`, `quarterly`, `yearly`), `compoundFrequencies`
   (`annually`, `monthly`). `depositFrequencies` values (30.41…, 91.25) contain dots, which
   next-intl doesn't allow in keys.
3. **English typos fixed:** "Annualy" → "Annually", "Bi-Annualy" → "Semi-annually", "Pleae sign
   in…" → "Please sign in…". Everything else in `en` is unchanged.
4. **One object per calculator** (repeated labels such as "Initial Value" can differ per context:
   Alkupääoma/Alkuarvo).
5. **One PR.**

## Translations

The `en`/`fi`/`sv` texts are in `messages/<locale>/finance.json` (reviewed by the owner before
implementing; Swedish still needs the native review in Decided 5 of `00-epic.md`). Terms follow
the calculator names and descriptions from 04 (Katelaskuri, Kannattavuusraja, Keskihinta,
Påslag, Nollpunkt, Genomsnittskostnad, Börsvärde, Ingångspris). Owner decisions: "Total
Principal" is the cumulative principal ("Sijoitettu pääoma", "Investerat kapital"); Swedish
"Contribution Margin %" is "Täckningsgrad"; the EPS short label stays "EPS".

## Files changed

1. The 12 calculator folders (`Calculator.tsx`, `Report.tsx`; compound interest also
   `Breakdown.tsx`, `BreakdownControls.tsx`, `BreakdownTable.tsx`, `BreakdownChart.tsx`).
2. `constants/data.ts`, `lib/utils.ts` + test, `i18n/messages.ts`.
3. `messages/{en,fi,sv}/finance.json`.
4. `docs/plans/i18n/00-epic.md` checklist, `AGENTS.md`.

## Completeness check

- `messages/messages.test.ts` and `i18n/messages.test.ts` pass.
- `lib/utils.test.ts`: the lookups (stored values, including 30.416666666666666666666666666667,
  and fallbacks); every finance option list has exactly its ids in `en` `finance.options`, and the
  `durationValues`/`contributionAmounts`/`depositAmounts` messages contain `{duration}`/`{amount}`.
- Searched the 28 touched component files (case-sensitive) for the patterns in 03 and for `'N/A'`,
  `` `Total ``, `` `Year ``, `` `Month ``, `.label`, `shortLabel` and the old getter names: the
  only match is the file extension in `<span aria-hidden>.xlsx</span>`.
- Manual check in `fi` and `sv` (owner): every finance calculator's form, a calculation, the
  report, and the compound interest chart (legend, tooltip, axis), table and `.xlsx` export
  (sheet name, column headers); long labels at 320 px; saved calculations load.

## Acceptance criteria

- Forms and reports of all 12 finance calculators follow the selected language; saved calculations
  load unchanged; `en` unchanged except the typo fixes (Decided 3).
- Lint, typecheck, format check, tests and build pass.
