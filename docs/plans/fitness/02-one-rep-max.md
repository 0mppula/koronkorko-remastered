# 02 One-Rep Max Calculator

Epic: `epic/fitness-calculators` (see `00-epic.md`) · Branch: `feature/one-rep-max-calculator`
(from an up-to-date epic branch; first commit is `01-category.md`, PR into the epic).

Follow "Adding a calculator" in `AGENTS.md`, and steps 1–6 of "Adding an aviation calculator" for
the weight field (base kg, `unitNumberFieldSchema`, module-level `unitFields`, `formatBaseValue`).
This plan only lists what is specific to this calculator. Form and report mirror
`markup-calculator` and `dividend-yield-calculator` (two inputs, results in `ReportGroup`s) and
`turn-performance-calculator` (a unit field next to a plain number field in one schema); the
percentage table mirrors the stations `Table` in `weight-and-balance-calculator/Report.tsx`.

## Goal

Estimate the one-rep max (1RM) from a weight lifted for a number of repetitions, with the Epley
and Brzycki formulas, and show loads at percentages of the 1RM. Uses the existing **weight** unit
preference (kg, lb; base kg). No new unit preference.

## Decisions

- **Inputs:** weight lifted (weight unit) and reps (whole number, 1 to 20).
- **Outputs:** estimated 1RM by Epley and by Brzycki, each in its own `ReportGroup`. No average.
- **Reps = 1:** both results equal the weight lifted (Epley alone would give 1.0333 × weight;
  Brzycki gives the weight exactly).
- **Percentage table:** a shadcn `Table` with two columns, "% of 1RM (Epley)" and "Load" (no reps
  column), based on the **Epley** 1RM, 95% down to 50% in 5% steps (10 rows). The percentages are
  a design decision, not a cited value.
- **Limits (base units), confirmed:** weight > 0 and ≤ 1,000 kg; reps integer 1 to 20 (raised from 10;
  Info says the estimates diverge and become less reliable above about 10 reps). Defaults
  `{ weight: 100, reps: 5 }`.
  **Computed results** need no extra check: for reps ≤ 20 Epley is at most `1 + 20/30 = 5/3` ×
  weight and Brzycki at most `36/17` × weight (denominator `37 − r ≥ 17`), so they stay finite and
  positive.
- **Number formatting:** weights with `formatBaseValue`; reps (`toFixed(0)`) and percentages are
  fixed, not `formatNumber`.
- **Rules of thumb:** none.

## Scope

- Full-stack calculator (Prisma model, API routes, save, rename, update, import, delete, free-plan
  limit, tests).

## Out of scope

- Other 1RM formulas (Lombardi, Mayhew, O'Conner, Wathan, Lander), an average of formulas.
- Reps above 20, RPE/RIR input, a reps column in the table, plate rounding or plate loading.

## Inputs and outputs (base units)

| Field                   | Base unit | Preference | Notes                                              |
| ----------------------- | --------- | ---------- | -------------------------------------------------- |
| `weight` (input)        | kg        | weight     | > 0, ≤ 1,000                                       |
| `reps` (input)          | —         | none       | integer 1–20; Prisma `Int` (like `eventTries`)     |
| report `epley`          | kg        | weight     | `weight` when `reps` is 1                          |
| report `brzycki`        | kg        | weight     |                                                    |
| report `percentageRows` | kg        | weight     | `{ percentage, load }[]`, load = % × the Epley 1RM |

`oneRepMaxUnitFields`: `{ weight: 'weight' }`.

## Formulas

Source: Wikipedia, "One-repetition maximum" (opened; formula table in the page's wikitext). It gives
Epley `w · (1 + r/30)` "assuming r > 1" and Brzycki `w · 36/(37 − r)`; the worked example "100
pounds … for 10 reps … 133 pounds for both formulae" and for 6 reps "approximately 120 pounds"
(Epley) and "approximately 116 pounds" (Brzycki); "the estimate may vary by 10% or more"; and the
chart caption "The formulas greatly diverge after about 10 reps." The original publications (Epley
1985, Brzycki) were **not opened** and are not cited.

- Epley: `1RM = w × (1 + r / 30)`; for `r = 1`, `1RM = w`.
- Brzycki: `1RM = w × 36 / (37 − r)`.
- Table: `load = Epley 1RM × p / 100` for `p` = 95, 90, …, 50.

## Zod schema rules (`schemas/index.ts`)

- `createOneRepMaxFormDataSchema(units)`:
    - `weight`: `unitNumberFieldSchema('Weight', 'weight', units.weight, { min: 0, minExclusive:
true, max: 1000 })` → `"Weight must be greater than 0.00 lb"`, `"Weight cannot be greater than
2,204.62 lb"` (rounded inwards).
    - `reps`: `numberFieldSchema('Reps').int({ message: 'Reps must be a whole number' }).min(1,
{ message: 'Reps must be at least 1' }).max(10, { message: 'Reps cannot be greater than 10' })`
      (not `positiveIntegerFieldSchema`, whose `.int()` has zod's default message and min 0).
- No cross-field checks or `.transform`.
- `oneRepMaxFormDataSchema = createOneRepMaxFormDataSchema(BASE_UNITS)`.

## UI

- `Calculator.tsx`: module-level `oneRepMaxUnitFields`, defaults (base units)
  `{ weight: 100, reps: 5 }`. Inputs in one `FormGroup`: "Weight Lifted"
  (`NumberInputWithIcon iconType="unit"`, `getUnitSymbol('weight', units.weight)`), "Reps" (shadcn
  `Input type="number" step="1" min={1}`, as `eventTries`, but without setting an empty value to
  0 on blur; an empty value is reported as "Reps must be at least 1").
- `Report.tsx`: Weight Lifted and Reps, `ReportDivider`, "Estimated 1RM (Epley)" and "Estimated
  1RM (Brzycki)" (`formatBaseValue`), then, only when reps > 10, a full-width "Accuracy"
  `ReportGroup` ("Above about 10 reps the formulas diverge greatly; the estimates are less
  reliable.", as the weight and balance "Weight Check"), then a `Table` ("% of 1RM (Epley)" | "Load", right-aligned
  load, `whitespace-nowrap`, as in weight and balance), `<CalculatorDisclaimer category="fitness" />`.
- `Info.tsx`: what a 1RM is, both formulas, why reps = 1 returns the weight, the Wikipedia worked
  example, the table percentages, accuracy ("10% or more"; 1 to 20 reps accepted, but above about
  10 reps the formulas diverge greatly and the estimates become less reliable), then
  `<p>{calculatorDisclaimers.fitness}</p>`, `ReportSource` (Wikipedia, "One-repetition maximum").

## Files to create or change

1. `prisma/schema.prisma`: `type OneRepMaxCalculationFormData { weight Float reps Int }`,
   `model OneRepMaxCalculation`, `OneRepMaxCalculations OneRepMaxCalculation[]` on `User`. Run
   `npx prisma generate`.
2. `schemas/index.ts` + test.
3. `types/calculations.ts`: `IOneRepMaxFormData`, `OneRepMaxReportProps`, add to
   `CalculationType`.
4. `lib/calculatorFns.ts` + test: `calculateOneRepMax`.
5. `constants/api.ts`: `ONE_REP_MAX_CALCULATIONS_API_URL = '/api/one-rep-max-calculations'`,
   `ONE_REP_MAX_CALCULATIONS_QUERY_KEY = 'one-rep-max-calculations'`.
6. `constants/calculators.ts`: `{ name: 'One-Rep Max Calculator', url: 'one-rep-max-calculator',
category: 'fitness', description: 'Estimate your one-rep max with the Epley and Brzycki formulas
and see training loads at percentages of it, given the weight lifted and the number of reps.
Additionally, logged in users can save their calculations.' }`.
7. `app/api/one-rep-max-calculations/route.ts` and `[id]/route.ts`.
8. `app/(calculators)/(fitness)/one-rep-max-calculator/`: `page.tsx`, `Calculator.tsx`,
   `Report.tsx`, `Info.tsx`.
9. `README.md` fitness entry; `00-epic.md` (check off 01 and 02).

## Test cases

`calculateOneRepMax` (`toBeCloseTo(x, 6)`), exact derivations from the formulas above, computed in
a standalone Python `decimal` script (`/tmp/one_rep_max.py`, not committed):

| Weight | Reps | Epley                   | Brzycki                   | Source                      |
| ------ | ---- | ----------------------- | ------------------------- | --------------------------- |
| 100 kg | 1    | 100 kg                  | 100 kg                    | decision, `36/36`           |
| 100 kg | 5    | 116.666… kg (`350/3`)   | 112.5 kg (`36/32`)        | exact derivation            |
| 60 kg  | 8    | 76 kg                   | 74.482759 kg (`2160/29`)  | exact derivation            |
| 100 kg | 10   | 133.333… kg (`400/3`)   | 133.333… kg (`36/27`)     | exact derivation            |
| 100 kg | 20   | 166.666667 kg (`500/3`) | 211.764706 kg (`3600/17`) | exact derivation            |
| 100 lb | 6    | 120                     | 116.129032                | Wikipedia ≈120/≈116 (± 0.5) |

- Wikipedia rounds to whole pounds, so the 6- and 10-rep examples assert the exact value and a
  0.5 tolerance to the source's figure (133 for both at 10 reps).
- Independent verification: the inverse formulas (`w = epley / (1 + r/30)`,
  `w = brzycki × (37 − r)/36`) give back the weight for reps 2–10, 15 and 20; at 10 reps both formulas give
  `4/3 × w`.
- Units (through `formDataToBaseUnits`): 225 lb × 5 → 102.05828325 kg, Epley 262.5 lb
  (`225 × 7/6`, shown "262.50 lb"), Brzycki 253.125 lb (`225 × 36/32`).
- Table for 100 kg × 5: 95 → 110.833333, 90 → 105, 85 → 99.166667, 80 → 93.333333, 75 → 87.5,
  70 → 81.666667, 65 → 75.833333, 60 → 70, 55 → 64.166667, 50 → 58.333333 (in this order).
  For 140 kg × 1 the table is based on 140 (95% → 133, 50% → 70).
- The inputs are returned unchanged.

Schema: valid input; missing and negative fields; weight 0.01 accepted, 0 rejected ("Weight must be
greater than 0.00 kg"), 1,000 accepted, 1,000.01 rejected ("… 1,000.00 kg"); in lb 2,204.62
accepted, 2,204.63 rejected ("Weight cannot be greater than 2,204.62 lb"), 0 rejected ("… 0.00
lb"); the lb form value of 1,000 kg (from `formDataFromBaseUnits`) accepted; reps 0, 21 and 2.5
rejected with their messages ("Reps cannot be greater than 20" for 21), 1 and 20 accepted; numeric
strings coerced.

## Acceptance criteria

- `/one-rep-max-calculator` appears in the Fitness section, the category filter and search.
- Results match the table above in kg and lb; storage is kg.
- Save, rename, update, import, delete and free-plan limit work. Disclaimer present.
- Lint, typecheck, format check and tests pass.

## Open questions

None. Decided: the table uses the Epley 1RM; 95% down to 50% in 5% steps; weight ≤ 1,000 kg and
defaults `{ weight: 100, reps: 5 }`; source Wikipedia (opened), originals not cited.

**Status: done** (commit "Add one-rep max calculator" on `feature/one-rep-max-calculator`, after
"Add fitness category"). `calculateOneRepMax` keeps the percentages in a module constant
(`ONE_REP_MAX_PERCENTAGES`); the report props type the rows as `OneRepMaxPercentageRow`.
