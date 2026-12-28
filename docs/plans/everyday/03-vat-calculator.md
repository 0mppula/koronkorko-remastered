# 03 VAT Calculator

- Branch: `feature/vat-calculator` (from an up-to-date `epic/super-app`, PR into it) · Size: S
- Depends on: 01, [i18n/16](../i18n/16-arabic.md) · Can run alongside: aviation, fitness
- Status: not started

Follow "A new calculator after platform/06" in the [shared design](../platform/00-epic.md). Mirror
[01](01-category-and-percentage-calculator.md). `<x>` is `vat`, `<id>` is `vat`.

## Goal

Add VAT to a price, or find the VAT inside a price.

## Decisions

- **The user types the rate.** No list of countries: rates change, and a wrong one is worse than
  none.
- **The start value is 25.5%**, the general rate in Finland, where most visitors are. A line below
  the field says that the rate must be checked.
- **Not rounded inside, 2 decimals on screen** (yen: none). Invoices may round per line; the Info
  page says so.
- **Money uses the display currency.** If [finance/01](../finance/01-saved-currency.md) is merged,
  set `savesCurrency: true` in the registry; if not, that plan adds it.

## Scope

One calculator with saving and opening.

## Out of scope

- Rates by country, several lines, reverse charge, invoices.

## Inputs and results

| Field     | Limits                 | Default  |
| --------- | ---------------------- | -------- |
| `kind`    | `addVat`, `extractVat` | `addVat` |
| `amount`  | above 0, up to 10¹²    | 100      |
| `vatRate` | 0 to 100%              | 25.5     |

Results: price without VAT, VAT, price with VAT.

- Add: `vat = amount × rate / 100`
- Extract: `vat = amount × rate / (100 + rate)`

The second one is the "VAT fraction" of HMRC's VAT Notice 700, section 7.3.1.

## Texts

- `calculators.vat`: "VAT Calculator" · "Add VAT to a price or calculate the VAT included in it.
  Additionally, logged in users can save their calculations."
- `everyday.vat`: "Add VAT to a price", "Find the VAT in a price", "Price without VAT", "Price with
  VAT", "VAT rate", "VAT", `rateNote` "Check which rate applies in your country and for your
  product."
- `infoEveryday.vat`: both formulas with the first two test cases; "Why you can't just subtract the
  rate": "25% of 100 is 25, but a price of 100 with 25% VAT contains 20."; rounding; links to the
  sources below.
- Terms: fi "arvonlisävero (ALV)", "veroton hinta", "verollinen hinta"; sv "moms", "pris exklusive
  moms", "pris inklusive moms"; es "IVA"; zh "增值税"; ar "ضريبة القيمة المضافة".

## Sources, opened on 2026-12-28

- Finnish Tax Administration, "Rates of VAT" (25.5, 13.5 and 10%, updated 2026-01-01), and its guide
  with the example 800 + 25.5% = 1,004.
- Swedish Tax Agency, VAT rates (25, 12 and 6%): 100 kr with 25% is 80 kr without.
- HMRC, VAT Notice 700, sections 7.3.1 and 17.5.

Open the current pages again when writing the Info page, and link to them there.

## Files to create or change

The list "A new calculator after platform/06". Page folder:
`app/[locale]/(calculators)/(everyday)/vat-calculator/`.

## Test cases

| Question                     | VAT       | Other price  |
| ---------------------------- | --------- | ------------ |
| 800 without, 25.5% (Finland) | 204       | 1,004 with   |
| 1,004 with, 25.5%            | 204       | 800 without  |
| 100 with, 25% (Sweden)       | 20        | 80 without   |
| 2.40 with, 20% (HMRC)        | 0.40      | 2.00 without |
| 160 with, 20%                | 26.666667 | 133.333333   |
| 100, 0%, both ways           | 0         | 100          |

- Adding VAT and then extracting it gives the same VAT for rates 0, 6, 25.5 and 100.
- Rate −1 and 101, amount 0, empty fields: errors.

## Acceptance criteria

- The first three rows on the page.
- With yen no decimals; with another currency its own symbol.
- Saving and opening work without a new model or route.

## Open questions

None.
