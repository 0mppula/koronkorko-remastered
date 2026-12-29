# 01 The everyday area and the percentage calculator

- Branch: `feature/percentage-calculator` (from an up-to-date `epic/super-app`, PR into it) · Size:
  M
- Depends on: [platform/06](../platform/06-split-by-area.md) · Can run alongside: platform/03,
  aviation, fitness
- Status: done

The first calculator built by "A new calculator after platform/06" in the
[shared design](../platform/00-epic.md). Mirror [the fitness category](../fitness/01-category.md)
for the area and the markup calculator for the form. `<x>` is `percentage`, `<id>` is `percentage`.

## Goal

A fourth area, "Everyday", with a calculator that answers the five usual percentage questions.

## Decisions

- **It also tests the new recipe.** If a step of the recipe in `docs/adding-a-calculator.md` is
  missing or wrong, correct the recipe in the same pull request and say so in its description.
- **One calculator with a choice of question**, not five calculators. People search for "percentage
  calculator" and then look for their question.
- **The questions are written as sentences**, so that nobody must know which number is "the base".
- **Change from a negative number** is measured against its size: −80 to −60 is +25%. From 0 there
  is no answer, and the form says so.
- **Numbers are formatted like the finance numbers** (`formatNumber`, the browser's locale), with 2
  decimals.
- **Percent and percentage points** are explained in the Info page, because they are often mixed up.

## Scope

The area, the calculator with saving and opening, report rows.

## Out of scope

- Fractions, several changes in a row, VAT ([03](03-vat-calculator.md)), an area page
  ([platform/10](../platform/10-area-pages.md)).

## The area

| Where                                                        | What                                                                            |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| `constants/calculators.ts`                                   | `{ value: 'everyday' }` last in `calculatorCategories`                          |
| `app/page.tsx`                                               | `categoryIcons`: `Percent` from lucide-react                                    |
| `common.disclaimers.everyday`                                | "For informational purposes only. Check important results yourself."            |
| `calculators.categories.everyday`                            | "Everyday"                                                                      |
| `landing.categoryCalculator.everyday`, `landing.description` | "Everyday calculator"; "… finance, aviation, fitness and everyday calculators." |
| `app/manifest.ts`                                            | the same description                                                            |
| `i18n/messages.ts`                                           | namespaces `everyday` and `infoEveryday`                                        |
| `schemas/`, `lib/calculatorFns/`, `lib/reportRows/`          | `everyday.ts` with a test; add the first two to `index.ts`                      |
| `lib/filterCalculators.test.ts`, `README.md`, `AGENTS.md`    | the new category                                                                |

## Inputs and results

`kind` is a radio group. Each kind shows two fields. Fields that aren't shown are stored as `null`.

| `kind`             | Question                                      | Fields                | Result                          |
| ------------------ | --------------------------------------------- | --------------------- | ------------------------------- |
| `percentOf`        | What is a percentage of a number?             | `percentage`, `total` | `total × percentage / 100`      |
| `percentageShare`  | What percentage is one number of another?     | `part`, `total`       | `part / total × 100`            |
| `percentageChange` | By how many percent did a number change?      | `from`, `to`          | `(to − from) / abs(from) × 100` |
| `applyChange`      | What is a number after a change in percent?   | `from`, `percentage`  | `from × (1 + percentage / 100)` |
| `beforeChange`     | What was a number before a change in percent? | `to`, `percentage`    | `to / (1 + percentage / 100)`   |

The last three also show the difference between the two numbers.

`calculatePercentage(formData)` returns `{ kind, inputs, result, difference: number | null }`.
`inputs` holds the two fields of the question in order, each with its name, label and value. The
question list `percentageKinds` in `constants/data.ts` says which fields a question shows and what
they are called there, for the form, the messages and the report.

The code multiplies before it divides (`from × (100 + percentage) / 100`), so that 80 + 15% is
exactly 92 without rounding noise. It reads the values with `Number(...)`, because a calculation
that was changed and opened again without reloading still holds the typed text (a known bug, see
"Any time" in the [roadmap](../00-roadmap.md)).

## Zod schema rules

`createPercentageFormDataSchema(t)`:

- Numbers from −10¹² to 10¹², percentages from −1,000,000 to 1,000,000. Negative values are allowed,
  so the inputs use `min0={false}`.
- An empty shown field is required; it never becomes 0. Use `z.unknown()` and check in
  `superRefine`, as the weight and balance rows do.
- Messages have no full stop at the end, like the others in `validation.json`.
- `total` 0 with `percentageShare`: "A percentage of zero can't be calculated"
- `from` 0 with `percentageChange`: "A change from zero has no percentage"
- `percentage` −100 with `beforeChange`: "After a change of −100% nothing is left, so the number
  before can't be calculated"
- A result beyond 10¹⁵: "The result is too large" on the second field.

## UI

- Defaults: `percentOf`, 15% of 80; the hidden fields fit them (`constants/defaultInputs.ts`).
  Switching the question keeps values with the same field name and clears errors.
- Percentage fields use the `%` icon of `NumberInputWithIcon`; the other fields have none
  (`iconType="none"`).
- The report starts with the result and, for a change, the difference; after a divider come the
  inputs, with the names they have in the form.
- `CalculatorDisclaimer category="everyday"` at the end.

## Texts

- `calculators.percentage`: "Percentage Calculator" · "Calculate a percentage of a number, a share,
  or a change in percent. Additionally, logged in users can save their calculations."
- `everyday.percentage`: "What do you want to calculate?", the five questions, "Percentage", "Part",
  "Total", "From", "To", "Change in percent", "Number before the change", "Number after the change",
  "Result", "Difference". The hint for `percentage` with a change: "Use a minus sign for a
  decrease."
- `infoEveryday.percentage`: one formula and one example per question (the test cases below);
  "Percent and percentage points": "A rate that rises from 4% to 5% rises by 1 percentage point, or
  by 25 percent."; "Why −20% doesn't undo +20%": "100 plus 20% is 120. 120 minus 20% is 96."
- Terms: fi "prosenttilaskuri", "prosenttiyksikkö"; sv "procenträknare", "procentenhet"; Finnish and
  Swedish write a (non-breaking) space before `%` in running text. The area is "Arki" and "Vardag".

## Files to create or change

The area table, then the list "A new calculator after platform/06". Page folder:
`app/(calculators)/(everyday)/percentage-calculator/`.

## Test cases

Calculated by hand and checked with the inverse question:

| Question           | Input      | Result | Difference |
| ------------------ | ---------- | ------ | ---------- |
| `percentOf`        | 15% of 80  | 12     | –          |
| `percentageShare`  | 12 of 80   | 15%    | –          |
| `percentageChange` | 80 to 92   | 15%    | 12         |
| `percentageChange` | −80 to −60 | 25%    | 20         |
| `percentageChange` | 80 to 0    | −100%  | −80        |
| `applyChange`      | 80, +15%   | 92     | 12         |
| `applyChange`      | 80, −100%  | 0      | −80        |
| `beforeChange`     | 92, +15%   | 80     | 12         |

- 4% to 5% as numbers: 25%. 100, +20%, then −20%: 96.
- The four schema errors; both limits; an empty field; a hidden field with nonsense in it is
  ignored.
- For 20 pairs of numbers: `beforeChange(applyChange(x, p), p)` gives `x` within a relative 1e-12.
- Every question has an `en` label (`everyday option messages` in `lib/utils.test.ts`).

## Acceptance criteria

- The landing page shows the section "Everyday" with its icon; search and filter find the
  calculator.
- Saving, opening, renaming and deleting work with the shared collection, and the free limit answers
  at the fourth save.
- `git diff --stat` shows no new route file, no new Prisma model and no new constant in
  `constants/api.ts`.
- The other areas look and behave as before.

## Open questions

None.
