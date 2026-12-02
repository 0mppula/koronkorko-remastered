# 03 Heart Rate Zones Calculator

Epic: `epic/fitness-calculators` (see `00-epic.md`) · Branch:
`feature/heart-rate-zones-calculator` (from an up-to-date epic branch after 01–02 are merged; PR
into the epic).

Follow "Adding a calculator" in `AGENTS.md`. No unit preference is used, so there are no
`unitFields` (like the heading calculator). This plan only lists what is specific to this
calculator. Optional inputs mirror `crosswind-calculator` (gust speed) and
`turn-performance-calculator` (stall speed: `z.preprocess(emptyToUndefined, … .nullish())`,
"(optional)" label, empty placeholder); the zones table mirrors the stations `Table` in
`weight-and-balance-calculator/Report.tsx`.

## Goal

Given the age and optionally the resting and the measured maximum heart rate, show the maximum
heart rate (measured if given, otherwise estimated from the age) and five training zones as bpm
ranges.

## Decisions

- **Inputs:** age (whole number), optional resting heart rate and optional measured maximum heart
  rate (both with the fixed symbol "bpm").
- **Maximum heart rate:** the measured value when given, otherwise Tanaka `208 − 0.7 × age` (no
  formula select).
- **Zones:** five zones, 50–60, 60–70, 70–80, 80–90 and 90–100% (Polar). Without a resting heart
  rate they are % of the maximum; with one, the same percentages of the heart rate reserve
  (Karvonen). The report shows the method.
- **Outputs:** the maximum heart rate in a `ReportGroup` (labelled measured or estimated), the
  method, and the five zones in a shadcn `Table` with columns Zone | % | Heart Rate Range.
- **Formatters:** `formatHeartRate(bpm)` (`"191 bpm"`) and `formatHeartRateRange(low, high)`
  (`"90–108 bpm"`) in `lib/utils.ts`, NaN shown as 0, tested in `lib/utils.test.ts`.
- **Rounding:** calculated and stored values are never rounded. Display rounds each value to whole
  bpm with `Math.round` (halves up, like `formatHoursMinutes`), so adjacent zones share a bound
  (`90–108`, `108–126`). Why: heart rate monitors and every opened example (Polar's `108–126`,
  Wikipedia's `125 bpm`) use whole bpm, and rounding the same boundary the same way leaves no gaps
  or overlaps. To keep half-bpm values exact (so they round up, not down from `x.4999…`), Tanaka is
  `208 − (7 × age) / 10` and zones are `rest + (percent × (max − rest)) / 100` with integer
  percentages.
- **Limits, confirmed:** age integer 18 to 100 (Tanaka: "healthy adults"; Wikipedia: most formulas
  are not applicable to children and adolescents); resting heart rate integer 30 to 120 bpm;
  measured maximum heart rate integer 100 to 230 bpm. Cross-field: resting < maximum used
  (measured or estimated), message on `restingHeartRate`, only when the involved fields passed their
  own checks. Defaults `{ age: 40, restingHeartRate: null, maxHeartRate: null }`.
- **Computed results:** the estimate for ages 18–100 is 195.4–138 bpm, so with the estimated
  maximum the cross-field check can't fail (resting ≤ 120); only a measured maximum can trigger
  it. Zones are monotonic because the percentages are.
- **Rules of thumb:** none.

## Scope

- Full-stack calculator (Prisma model, API routes, save, rename, update, import, delete, free-plan
  limit, tests).

## Out of scope

- A formula select, `220 − age`, sex-specific formulas, lactate-threshold or %VO2max zones, zone
  names in the table (Polar's names are only in Info), time-in-zone tracking.

## Inputs and outputs

| Field                           | Unit | Preference | Notes                                                                 |
| ------------------------------- | ---- | ---------- | --------------------------------------------------------------------- |
| `age` (input)                   | yr   | none       | integer 18–100                                                        |
| `restingHeartRate` (input)      | bpm  | none       | optional (`null`), integer 30–120                                     |
| `maxHeartRate` (input)          | bpm  | none       | optional (`null`), integer 100–230                                    |
| report `maxHeartRateUsed`       | bpm  | none       | measured or estimated, unrounded                                      |
| report `isMaxHeartRateMeasured` | —    | none       | for the label                                                         |
| report `zones`                  | bpm  | none       | `HeartRateZoneRow[]` `{ zone, minPercent, maxPercent, low, high }`, 5 |
| report `method`                 | —    | none       | `'maxHeartRate'` or `'heartRateReserve'`                              |

## Formulas

Sources:

- Tanaka, Monahan and Seals (2001), "Age-predicted maximal heart rate revisited", J Am Coll Cardiol
  37(1):153–156: **abstract opened** (Europe PMC, PMID 11153730): "A regression equation to predict
  HRmax is 208 − 0.7 x age in healthy adults"; meta-analysis of 351 studies (18,712 subjects),
  cross-validated in 514 healthy subjects; independent of gender and habitual physical activity.
  The full text was not opened (JACC/ScienceDirect blocked).
- Wikipedia, "Heart rate" (**opened**, linked as `ReportSource`): formula table (Tanaka `208 −
(0.7 × age)`, SD ~10 bpm); Limitations: SD of HRmax for a given age about 12 bpm, a maximal test
  is preferable; most formulas are not for children and adolescents; Karvonen section: `THR =
((HRmax − HRrest) × % intensity) + HRrest`, example HRmax 180, HRrest 70, 50% → 125 bpm.
- Karvonen, Kentala and Mustala (1957), PMID 13470504: **not opened** (no abstract available);
  not cited directly.
- Polar, "Heart Rate Zones" (**opened**, https://www.polar.com/en/guide/heart-rate-zones, the
  redirect target of `polar.com/blog/running-heart-rate-zones-basics/`): Zone 1 Very Light 50–60%,
  Zone 2 Light 60–70%, Zone 3 Moderate 70–80%, Zone 4 Hard 80–90%, Zone 5 Maximum 90–100% of HRmax;
  zone 2 examples "120–140 bpm" and "108–126 bpm". Named in the Info text (one `ReportSource` per
  page). Applying these percentages to the heart rate reserve is a design decision; Info says so.

Without a resting heart rate: `bpm = p × HRmax`. With a resting heart rate:
`bpm = HRrest + p × (HRmax − HRrest)`.

## Zod schema rules (`schemas/index.ts`)

- `heartRateZonesFormDataSchema` (no units), limits in `HEART_RATE_ZONES_LIMITS`, fields built with
  `wholeNumberWithinFieldSchema(fieldName, { min, max }, unit)` (`.int().min().max()` on
  `numberFieldSchema`):
    - `age`: `"Age must be a whole number"`, `"Age must be at least 18"`, `"Age cannot be greater
than 100"`.
    - `restingHeartRate`, `maxHeartRate`: `z.preprocess(emptyToUndefined, … .nullish())` with
      messages in bpm (`"Resting heart rate cannot be greater than 120 bpm"`, `"Maximum heart rate
must be at least 100 bpm"`).
- `superRefine`: resting ≥ maximum used (measured, or `estimateMaxHeartRate(age)` from
  `lib/calculatorFns`) → path `restingHeartRate`, `"Resting heart rate must be lower than the
maximum heart rate (110 bpm)"` (`formatHeartRate`); only when the involved fields passed their
  own checks (`isWholeNumberWithin`).
- Known zod 3.22 quirk (AGENTS.md): `z.preprocess` skips its inner schema once an earlier field has
  an issue; add a `BUG:` `it.fails` test like fuel planning's instead of working around it.

## UI

- `Calculator.tsx`: defaults `{ age: 40, restingHeartRate: null, maxHeartRate: null }`, schema
  passed directly (no units, no `unitFields`, like heading). Inputs: "Age" (shadcn `Input
type="number" step="1" min={18}`, as "Reps"); one `FormGroup` with "Resting Heart Rate
  (optional)" and "Maximum Heart Rate (optional)" (`NumberInputWithIcon iconType="unit"
unitSymbol="bpm"`, `value={field.value ?? ''}`, `placeholder=""`, no reset to 0 on blur).
- `Report.tsx`: Age, Resting Heart Rate (only when given), `ReportDivider`, "Maximum Heart Rate
  (measured)" or "Maximum Heart Rate (estimated)" (`formatHeartRate`), "Method" ("Heart rate
  reserve (Karvonen)" / "Percentage of maximum heart rate"), then the `Table` (Zone | % | Heart
  Rate Range, e.g. `Zone 1 | 50–60% | 90–108 bpm`, range right-aligned, `whitespace-nowrap`),
  `<CalculatorDisclaimer category="fitness" />`.
- `Info.tsx`: Tanaka (healthy adults, age 40 → 180 bpm, SD about 12 bpm, a measured maximum is more
  accurate), Polar's zones with their names and the 108–126 example, Karvonen with the Wikipedia
  example, the rounding note, `<p>{calculatorDisclaimers.fitness}</p>`, `ReportSource`
  (Wikipedia, "Heart rate").

## Files to create or change

1. `prisma/schema.prisma`: `type HeartRateZonesCalculationFormData { age Int restingHeartRate Int?
maxHeartRate Int? }`, `model HeartRateZonesCalculation`, `HeartRateZonesCalculations
HeartRateZonesCalculation[]` on `User`. Run `npx prisma generate`.
2. `schemas/index.ts` + test.
3. `types/calculations.ts`: `IHeartRateZonesFormData`, `HeartRateZonesReportProps`, add to
   `CalculationType`.
4. `lib/calculatorFns.ts` + test: `estimateMaxHeartRate`, `calculateHeartRateZones`, zones in a
   module constant `HEART_RATE_ZONES` (like `ONE_REP_MAX_PERCENTAGES`).
5. `lib/utils.ts` + test: `formatHeartRate`, `formatHeartRateRange`.
6. (`constants/data.ts` unchanged; the zones live in `calculatorFns`.)
7. `constants/api.ts`: `HEART_RATE_ZONES_CALCULATIONS_API_URL = '/api/heart-rate-zones-calculations'`,
   `HEART_RATE_ZONES_CALCULATIONS_QUERY_KEY = 'heart-rate-zones-calculations'`.
8. `constants/calculators.ts`: `{ name: 'Heart Rate Zones Calculator', url:
'heart-rate-zones-calculator', category: 'fitness', description: 'Calculate your maximum heart
rate and five training zones, given your age and optionally your resting and measured maximum
heart rate. Additionally, logged in users can save their calculations.' }`.
9. `app/api/heart-rate-zones-calculations/route.ts` and `[id]/route.ts` (`POST` saves optional
   fields as `?? undefined`; `PUT` replaces the whole `formData`).
10. `app/(calculators)/(fitness)/heart-rate-zones-calculator/`: `page.tsx`, `Calculator.tsx`,
    `Report.tsx`, `Info.tsx`.
11. `README.md` (calculator count, fitness entry `[26]`); `00-epic.md` (check off 03).

## Test cases

`calculateHeartRateZones` (exact derivations computed in a standalone Python `decimal` script,
`/tmp/heart_rate_zones.py`, not committed):

| Age | Resting | Measured max | Max used | Zone bounds (bpm)                   | Source / method        |
| --- | ------- | ------------ | -------- | ----------------------------------- | ---------------------- |
| 40  | —       | —            | 180      | 90, 108, 126, 144, 162, 180         | Polar zone 2 `108–126` |
| 20  | —       | —            | 194      | 97, 116.4, 135.8, 155.2, 174.6, 194 | exact derivation       |
| 25  | —       | —            | 190.5    | (exact `toBe`, shown "191 bpm")     | exact derivation       |
| 18  | —       | —            | 195.4    |                                     | exact derivation       |
| 100 | —       | —            | 138      |                                     | exact derivation       |
| 40  | —       | 200          | 200      | zone 2 120–140                      | Polar zone 2 `120–140` |
| 40  | —       | 190          | 190      | zone 5 high 190                     | measured wins          |
| 40  | —       | 181          | 181      | zone 1 low exactly 90.5             | exact derivation       |
| 40  | 70      | 180          | 180      | 125, 136, 147, 158, 169, 180        | Wikipedia 50% → 125    |
| 40  | 60      | —            | 180      | 120, 132, 144, 156, 168, 180        | exact derivation       |

- Independent verification: the inverse `(bpm − rest) / (max − rest) × 100` gives back each
  percentage; `(208 − estimate) / 0.7` gives back the age; the script asserts the same plus the
  Polar and Wikipedia examples.
- `null` optional fields (Prisma) are treated as not given; inputs are returned unchanged.

`formatHeartRate`: `180` → `"180 bpm"`, `190.5` → `"191 bpm"`, `195.4` → `"195 bpm"`, NaN →
`"0 bpm"`. `formatHeartRateRange`: `(114, 133)` → `"114–133 bpm"`, `(90.5, 108.6)` →
`"91–109 bpm"`, NaN → `"0–0 bpm"`.

Schema: valid input with and without optional fields; `undefined`/`''`/`null` optional fields
parse to `undefined`; missing and negative fields; each limit at and beyond; non-integers rejected;
resting ≥ measured maximum rejected (110/110, 110/105), 109/110 accepted; age 100 with resting 120
accepted (estimate 138); no cross-field issue when a field already failed; numeric strings
coerced; `BUG:` (`it.fails`) age 17 with resting 121 reports only `age` (zod 3.22 preprocess).

## Acceptance criteria

- `/heart-rate-zones-calculator` appears in the Fitness section, the category filter and search.
- Zones match the decided formula and source; the measured maximum replaces the estimate.
- Save, rename, update, import, delete and free-plan limit work; cleared optional fields are removed
  on update. Disclaimer present.
- Lint, typecheck, format check and tests pass.

## Open questions

None. Decided: Tanaka unless a measured maximum is given; five zones 50–100% (Polar); Karvonen
with a resting heart rate, method shown; whole-bpm display with shared bounds; limits and defaults
as above.

**Status: done** (commit "Add heart rate zones calculator" on
`feature/heart-rate-zones-calculator`).
