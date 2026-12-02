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
- **Maximum heart rate:** the measured value when given, otherwise estimated from the age with one
  fixed formula (open question; no formula select).
- **Outputs:** the maximum heart rate in a `ReportGroup` (labelled measured or estimated) and the
  five zones in a shadcn `Table` with columns Zone | % | bpm range.
- **bpm range formatter:** a new `formatHeartRateRange(low, high)` in `lib/utils.ts` (fixed
  `en-US`, whole bpm, e.g. `"114–133 bpm"`), with tests in `lib/utils.test.ts`.
- **Limits, proposed, to confirm:** age integer 10 to 100; resting heart rate integer 30 to 120
  bpm; measured maximum heart rate integer 100 to 230 bpm. Cross-field: resting < maximum (measured
  or estimated), message on `restingHeartRate`, only when the involved fields passed their own
  checks.
- **Computed results:** the estimated maximum for ages 10–100 stays within the measured limits for
  both candidate formulas (exact check in tests); zones are monotonic because the percentages are.
- **Rules of thumb:** none.

## Scope

- Full-stack calculator (Prisma model, API routes, save, rename, update, import, delete, free-plan
  limit, tests).

## Out of scope

- A formula select, sex-specific formulas, lactate-threshold or %VO2max zones, zone names beyond
  "Zone 1"–"Zone 5" unless sourced, time-in-zone tracking.

## Inputs and outputs

| Field                           | Unit | Preference | Notes                                                 |
| ------------------------------- | ---- | ---------- | ----------------------------------------------------- |
| `age` (input)                   | yr   | none       | integer 10–100 (proposed)                             |
| `restingHeartRate` (input)      | bpm  | none       | optional (`null`), integer 30–120 (proposed)          |
| `maxHeartRate` (input)          | bpm  | none       | optional (`null`), integer 100–230 (proposed)         |
| report `maxHeartRateUsed`       | bpm  | none       | measured or estimated                                 |
| report `isMaxHeartRateMeasured` | —    | none       | for the label                                         |
| report `zones`                  | bpm  | none       | `{ zone, minPercent, maxPercent, low, high }[]`, 5    |
| report `method`                 | —    | none       | `'maxHeartRate'` or `'heartRateReserve'` (if decided) |

## Formulas

Sources, all **to verify** (not opened):

- Tanaka, Monahan and Seals (2001), "Age-predicted maximal heart rate revisited": candidate
  `HRmax = 208 − 0.7 × age`.
- The traditional `HRmax = 220 − age` (origin usually attributed to Fox et al.; to verify).
- Karvonen (heart rate reserve): `target = HRrest + p × (HRmax − HRrest)`.
- Zone boundaries: percentages of HRmax (or of HRR) vary by source; candidate sources to open:
  ACSM's Guidelines for Exercise Testing and Prescription, and the source of the chosen formula.

Without a resting heart rate: `bpm = p × HRmax`. With a resting heart rate (if Karvonen is
decided): `bpm = HRrest + p × (HRmax − HRrest)`.

## Zod schema rules (`schemas/index.ts`)

- `heartRateZonesFormDataSchema` (no units):
    - `age`: `numberFieldSchema('Age').int({ message: 'Age must be a whole number' })` with min and
      max messages (`"Age must be at least 10"`, `"Age cannot be greater than 100"`).
    - `restingHeartRate`, `maxHeartRate`: `z.preprocess(emptyToUndefined, numberFieldSchema(…)
.int(…).min(…).max(…).nullish())` with messages in bpm (`"Resting heart rate cannot be greater
than 120 bpm"`).
- `superRefine`: resting ≥ maximum (measured, or estimated from a valid age) → path
  `restingHeartRate`, `"Resting heart rate must be lower than the maximum heart rate (180 bpm)"`;
  only when `age`, and the involved heart rates passed their own checks.
- Known zod 3.22 quirk (AGENTS.md): `z.preprocess` skips its inner schema once an earlier field has
  an issue; add a `BUG:` `it.fails` test like fuel planning's instead of working around it.

## UI

- `Calculator.tsx`: defaults `{ age: 40, restingHeartRate: null, maxHeartRate: null }` (proposed).
  Inputs: "Age" (shadcn `Input type="number" step="1"`, as `eventTries`); one `FormGroup` with
  "Resting Heart Rate (optional)" and "Maximum Heart Rate (optional)" (`NumberInputWithIcon
iconType="unit" unitSymbol="bpm"`, `value={field.value ?? ''}`, `placeholder=""`, no reset to 0
  on blur).
- `Report.tsx`: Age, resting heart rate (only when given), `ReportDivider`, "Maximum Heart Rate
  (measured)" or "Maximum Heart Rate (estimated)" (whole bpm), the method if Karvonen is decided
  ("Heart rate reserve" / "Percentage of maximum heart rate"), then the `Table` (Zone | % | bpm
  range, e.g. `Zone 1 | 50–60% | 90–108 bpm`), `<CalculatorDisclaimer category="fitness" />`.
- `Info.tsx`: the chosen HRmax formula with its opened source, the zone percentages and their
  source, Karvonen (if decided), that measured values beat estimates, `<p>{calculatorDisclaimers
.fitness}</p>`, `ReportSource`.

## Files to create or change

1. `prisma/schema.prisma`: `type HeartRateZonesCalculationFormData { age Int restingHeartRate Int?
maxHeartRate Int? }`, `model HeartRateZonesCalculation`, `HeartRateZonesCalculations
HeartRateZonesCalculation[]` on `User`. Run `npx prisma generate`.
2. `schemas/index.ts` + test.
3. `types/calculations.ts`: `IHeartRateZonesFormData`, `HeartRateZonesReportProps`, add to
   `CalculationType`.
4. `lib/calculatorFns.ts` + test: `calculateHeartRateZones`.
5. `lib/utils.ts` + test: `formatHeartRateRange`.
6. `constants/data.ts`: `heartRateZones` (`{ zone, minPercent, maxPercent }[]`, values from the
   decided, opened source).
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
11. `README.md` fitness entry; `00-epic.md` (check off 03).

## Test cases

`calculateHeartRateZones` (exact derivations, standalone script):

| Age | Resting | Measured max | Max used            | Source / method                    |
| --- | ------- | ------------ | ------------------- | ---------------------------------- |
| 40  | —       | —            | 180 (both formulas) | `208 − 28 = 180`, `220 − 40 = 180` |
| 20  | —       | —            | 194 (Tanaka) / 200  | exact derivation                   |
| 40  | —       | 190          | 190                 | measured wins                      |

- Zones: e.g. HRmax 180, 50–60% → 90–108 bpm; with Karvonen (if decided), rest 60, HRmax 180,
  50% → `60 + 0.5 × 120 = 120` bpm.
- Independent verification: at age 40 the two candidate formulas agree (different expressions,
  same value); the Karvonen zone at 100% equals HRmax and at 0% equals HRrest.
- Worked examples from the opened sources, once verified, replace or extend these rows.

`formatHeartRateRange`: `(114, 133)` → `"114–133 bpm"`; rounding of non-integer bounds (e.g.
`113.5`) as decided; `NaN` handled like the other formatters.

Schema: valid input with and without optional fields; `''`/`null` optional fields parse to
`undefined`; each limit at and beyond; non-integers rejected; resting ≥ maximum rejected (with a
measured maximum and with an estimated one); no cross-field message when a field already failed;
numeric strings coerced; the `BUG:` preprocess case.

## Acceptance criteria

- `/heart-rate-zones-calculator` appears in the Fitness section, the category filter and search.
- Zones match the decided formula and source; the measured maximum replaces the estimate.
- Save, rename, update, import, delete and free-plan limit work; cleared optional fields are removed
  on update. Disclaimer present.
- Lint, typecheck, format check and tests pass.

## Open questions

1. **Estimated max HR formula** (one fixed formula, no select):
    - (a) Tanaka `208 − 0.7 × age` **(recommended)**; its claimed accuracy across ages must be
      checked in the opened source.
    - (b) `220 − age` (widely used; origin to verify)
2. **Zone boundaries:**
    - (a) 50–60, 60–70, 70–80, 80–90, 90–100% **(recommended)**: common five-zone split; source to
      open and cite before implementing.
    - (b) another published split (e.g. from ACSM), once opened.
3. **Karvonen when a resting heart rate is given:** yes, zones from heart rate reserve and the
   method shown in the report **(recommended)**, or always % of HRmax (then the resting heart rate
   is only displayed, and could be dropped).
4. **Range rounding:** round each bound to whole bpm and let adjacent zones share a bound (`90–108`,
   `108–126`) **(recommended)**, or end each zone one bpm below the next.
5. **Limits and defaults** as proposed above?
