# 01 Currency of saved amounts

- Branch: `feature/saved-currency` (from an up-to-date `epic/super-app`, PR into it) · Size: M
- Depends on: [platform/09](../platform/09-share-links.md) · Can run alongside: aviation, fitness
- Status: not started

Point 15 of the [shared design](../platform/00-epic.md).

## Goal

A calculation saved in euros still shows euros after the user switches to dollars. Swedish kronor
and other currencies can be chosen.

## Decisions

- **Amounts are never converted.** The currency is a label that belongs to the saved numbers.
- **The currency is stored next to `formData`, not in it**, and is optional. Older saves have none
  and show the user's setting, as today.
- **The saved currency applies to that calculation only.** It doesn't change the setting.
- **New currencies:** Swedish, Norwegian and Danish krone, Swiss franc, Polish zloty, Canadian and
  Australian dollar, Chinese yuan, Mexican peso, Brazilian real, Saudi riyal, UAE dirham. They match
  the languages of the app and its neighbours.
- **Dollars other than the US one and the yuan are formatted in `en-US`**, which writes `CA$`, `A$`,
  `MX$` and `CN¥`. In their own locale they would look like US dollars or yen.

## Scope

The list, the field on 11 models and the shared collection, saving, opening, sharing.

## Out of scope

- Exchange rates, two currencies in one calculation, the event probability calculator (no money).

## Design

`currencies` in `constants/data.ts` gets:

| Value                      | Symbol                    | Locale                    |
| -------------------------- | ------------------------- | ------------------------- |
| `sek`, `nok`, `dkk`        | `kr`, `kr`, `kr.`         | `sv-SE`, `nb-NO`, `da-DK` |
| `chf`, `pln`, `brl`        | `CHF`, `zł`, `R$`         | `de-CH`, `pl-PL`, `pt-BR` |
| `cad`, `aud`, `mxn`, `cny` | `CA$`, `A$`, `MX$`, `CN¥` | `en-US`                   |
| `sar`, `aed`               | `SAR`, `AED`              | `en-US`                   |

- **`formatCurrency`** writes zero from a fixed list and falls back to `$0.00`. For the new ones
  that would be wrong. Use `Intl.NumberFormat` for zero too; the results for the five old currencies
  stay the same (test it).
- **`formatCurrencyK`** (chart axes) uses `en-US` for all; leave it.
- **`NumberInputWithIcon`** has room for one character. Symbols of up to 3 characters need more
  space on that side.

**Data:** `currency String?` on the 11 finance models that hold money (all but
`EventProbabilityCalculation`). The shared collection has it already.

**API:** the body may have `currency`. The handler checks it against the list (`z.enum`, optional)
only for calculators with `savesCurrency: true` in the registry, and ignores it elsewhere. If the
VAT calculator (everyday/03) is merged, it gets the flag too. `store.create` and `store.update` take
it as an optional third value. `PUT` with `formData` stores the currency that comes with it.

**Opening** sets the display currency (platform/09) from the record. **Saving** sends the display
currency. When the user changes the currency setting while a calculation is open, the display
follows the setting, and the next save stores the new one.

The list in `/my-calculations` doesn't show amounts, so nothing changes there. "Download my data"
contains the field by itself.

## Texts

- `common.currencies.<value>.name` and `.pluralName` for the 12 new ones in every language.
- `common.savedInCurrency`: "Amounts in {currency}, as saved"
- `validation.invalidCurrency`: "Choose a currency from the list"

## Files to create or change

1. `constants/data.ts`, `lib/utils.ts` (`formatCurrency`), with tests.
2. `prisma/schema.prisma`, `npx prisma generate`.
3. `lib/calculations/{stores,registry,handlers}.ts`, with tests.
4. `lib/queryFns/calculations.ts`, `hooks/useCalculator.ts`, `hooks/useDisplayCurrency.ts`.
5. `components/Form/NumberInputWithIcon.tsx`; messages.
6. `AGENTS.md`: `savesCurrency`, and "read `useDisplayCurrency`, not `useCurrencyStore`, in
   finance".

## Test cases

`formatCurrency`, in code points (some locales use a narrow no-break space):

| Value, currency | Result         |
| --------------- | -------------- |
| 1234.5, `sek`   | `1 234,50 kr`  |
| 0, `sek`        | `0,00 kr`      |
| 1234.5, `dkk`   | `1.234,50 kr.` |
| 1234.5, `chf`   | `CHF 1’234.50` |
| 1234.5, `cad`   | `CA$1,234.50`  |
| 1234.5, `cny`   | `CN¥1,234.50`  |
| 0, `jpy`        | `¥0`, as today |

- Every currency has a name in every language, and `createUserPreferencesSchema` accepts it.
- Save with `eur`, change the setting to `usd`, open: `eur`. Update: stays `eur`.
- A record without currency: the setting.
- `currency: 'xxx'`: 400. `currency` sent to crosswind: ignored.

## Acceptance criteria

- The case in the goal, for one older calculator and in the chart and table of compound interest.
- The setting in the Preferences window doesn't change by opening a calculation.
- A calculation saved before this change opens as before.
- With `CHF` the symbol doesn't cover the number at 320 px.

## Open questions

None.
