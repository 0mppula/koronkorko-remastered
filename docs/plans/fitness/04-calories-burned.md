# 04 Calories Burned Calculator

Epic: `epic/fitness-calculators` (see `00-epic.md`) · Branch:
`feature/calories-burned-calculator` (from an up-to-date epic branch after 01–02 are merged; PR
into the epic).

Follow "Adding a calculator" in `AGENTS.md`, and steps 1–6 of "Adding an aviation calculator" for
the body weight field. This plan only lists what is specific to this calculator. It mirrors
`fuel-planning-calculator`: a `Select` from a list in `constants/data.ts` with a Prisma enum
(`fuelTypes` / `FuelType`), a unit field and a duration in `HoursMinutesInput` stored in minutes.

## Goal

Estimate the energy used by an activity from its MET value, the body weight and the duration. Uses
the existing **weight** unit preference (kg, lb; base kg). No new unit preference.

## Decisions

- **Inputs:** activity (`Select`), body weight (weight unit), duration (`HoursMinutesInput`, stored
  in minutes as in fuel planning).
- **Output:** energy in kcal (`MET × kg × hours`) in a `ReportGroup`.
- **Edition:** the 2024 Adult Compendium of Physical Activities (pacompendium.com), opened.
- **Activities:** 15 in `constants/data.ts` (`fitnessActivities`), each with `value`, `label`,
  `met` and `compendiumCode`, copied from the opened Compendium pages. All 15 are measured values:
  estimated values are marked in the page HTML with a red `<mark>` (`color:#bb0000`/`#b80000`),
  and none of the chosen rows has one (checked with `curl`).
- **Labels:** shortened Compendium descriptions. Where the Compendium gives a speed in mph, the mph
  text is kept as written ("2.8 to 3.4 mph", "6-6.3 mph") and the km/h equivalent follows after
  " / " (mph × 1.609344, rounded half up to 1 decimal, en dash for ranges), e.g. "Running, 6-6.3
  mph / 9.7–10.1 km/h (10 min/mile)". Paces (min/mile) are not converted.
- **Limits (base units), confirmed:** body weight > 0 and ≤ 500 kg (1,102.31 lb); duration > 0 and
  ≤ 1,440 min (24 h). **Computed results** stay finite and positive (at most 11.8 × 500 × 24 =
  141,600 kcal); no extra check.
- **Defaults, confirmed:** `{ activity: 'walkingModerate', bodyWeight: 70, duration: 60 }`.
- **Rounding:** calculated and stored values are never rounded. The report shows whole kcal with
  `en-US` grouping (`formatCalories`, `Intl.NumberFormat` halves away from zero: `210.5` →
  `"211 kcal"`), and the MET with one decimal (`toFixed(1)`).
- **Rules of thumb:** none.

## Scope

- Full-stack calculator (Prisma model, API routes, save, rename, update, import, delete, free-plan
  limit, tests).

## Out of scope

- Custom MET input, net calories (subtracting resting energy), corrected METs for age, sex or
  height, heart-rate-based estimates, kJ output, a searchable activity list.

## Inputs and outputs (base units)

| Field                | Base unit | Preference | Notes                                       |
| -------------------- | --------- | ---------- | ------------------------------------------- |
| `activity` (input)   | —         | none       | value from `fitnessActivities`; Prisma enum |
| `bodyWeight` (input) | kg        | weight     | > 0, ≤ 500                                  |
| `duration` (input)   | minutes   | none       | > 0, ≤ 1,440; entered as hours + minutes    |
| report `met`         | MET       | none       | from the activity                           |
| report `calories`    | kcal      | none       | `met × bodyWeight × duration / 60`          |

`caloriesBurnedUnitFields`: `{ bodyWeight: 'weight' }`.

## Activities (`constants/data.ts`)

`fitnessActivities` (`as const`, like `fuelTypes`), with a comment citing the Compendium pages.
`lib/utils.ts`: `FitnessActivity` type and `getFitnessActivity(value)` (the entry; the value is
typed, so it always exists). No label helper: the `Select`, `Report` and `Info` use the entry.
Prisma `enum FitnessActivity` has the same values.

| value                  | Label                                                             | Code  | MET  | Page                  |
| ---------------------- | ----------------------------------------------------------------- | ----- | ---- | --------------------- |
| walkingModerate        | Walking, 2.8 to 3.4 mph / 4.5–5.5 km/h, moderate pace             | 17190 | 3.8  | walking               |
| walkingBrisk           | Walking, 3.5 to 3.9 mph / 5.6–6.3 km/h, brisk, for exercise       | 17200 | 4.8  | walking               |
| hiking                 | Hiking, normal pace, fields and hillsides, no load                | 17082 | 5.3  | walking               |
| runningSlow            | Running, 5.0 to 5.2 mph / 8.0–8.4 km/h (12 min/mile)              | 12030 | 8.5  | running               |
| runningModerate        | Running, 6-6.3 mph / 9.7–10.1 km/h (10 min/mile)                  | 12050 | 9.3  | running               |
| runningFast            | Running, 7.5 mph / 12.1 km/h (8 min/mile)                         | 12080 | 11.8 | running               |
| cyclingLeisure         | Bicycling, <10 mph / <16.1 km/h, leisure                          | 01010 | 4.0  | bicycling             |
| cyclingModerate        | Bicycling, 12-13.9 mph / 19.3–22.4 km/h, leisure, moderate effort | 01030 | 8.0  | bicycling             |
| swimmingSlow           | Swimming laps, freestyle, slow, recreational                      | 18240 | 5.8  | water-activities      |
| swimmingFast           | Swimming laps, freestyle, fast, vigorous effort                   | 18230 | 9.8  | water-activities      |
| weightTraining         | Weight training, multiple exercises, 8–15 reps                    | 02054 | 3.5  | conditioning-exercise |
| weightTrainingVigorous | Weight lifting, power lifting or body building, vigorous          | 02050 | 6.0  | conditioning-exercise |
| ellipticalModerate     | Elliptical trainer, moderate effort                               | 02048 | 5.0  | conditioning-exercise |
| rowingMachineModerate  | Rowing, stationary ergometer, <100 W, moderate                    | 02071 | 5.0  | conditioning-exercise |
| yoga                   | Yoga, general                                                     | 02175 | 2.3  | conditioning-exercise |

Codes are strings, so `01010` keeps its leading zero.

## Formulas

Sources (opened 2026-12-02):

- pacompendium.com (2024 Compendium home): "MET: The ratio of the work metabolic rate to the
  resting metabolic rate. One MET is defined as 1 kcal/kg/hour and is roughly equivalent to the
  energy cost of sitting quietly"; the 5-digit code is the major heading (2 digits) and the
  specific activity (3 digits); "Please do not change MET values"; cite the website or Herrmann et
  al. (2024). Linked as `ReportSource`.
- pacompendium.com/unite-conversions/: "1 MET = 1 kcal/kg/hr". The same page also gives "METS to
  Kcal/min = multiply METS x 3.5 x body weight in kg then divide by 200", which is 5% higher; not
  used (decided formula: `MET × kg × h`).
- Category pages `/walking/`, `/running/`, `/bicycling/`, `/water-activities/`,
  `/conditioning-exercise/` (code, MET, description); footer: "Specific Activity Codes in red are
  estimated MET values".
- Herrmann et al. (2024), "2024 Adult Compendium of Physical Activities: A third update of the
  energy costs of human activities", J Sport Health Sci 13(1):6–12: **abstract opened** (Europe
  PMC, PMID 38242596): tailored for adults 19–59 years; 1,114 activities (912 measured, 202
  estimated) across 22 major headings. Full text not opened (ScienceDirect not readable);
  `/adult-compendium/` was blocked.

`calories = met × bodyWeight × duration / 60` (kg, minutes). The Compendium gives no worked
example.

## Zod schema rules (`schemas/index.ts`)

- `createCaloriesBurnedFormDataSchema(units)`:
    - `activity`: `z.enum` from `fitnessActivities`, message `"Choose an activity from the list"`.
    - `bodyWeight`: `unitNumberFieldSchema('Body weight', 'weight', units.weight, { min: 0,
minExclusive: true, max: 500 })` (`"Body weight cannot be greater than 1,102.31 lb"`).
    - `duration`: `greaterThanZeroNumberFieldSchema('Duration').max(1440, { message: 'Duration
cannot be greater than 24 h' })` (`"Duration must be greater than 0"`).
- No cross-field checks or `.transform`.
- `caloriesBurnedFormDataSchema = createCaloriesBurnedFormDataSchema(BASE_UNITS)`.

## UI

- `Calculator.tsx`: module-level `caloriesBurnedUnitFields`; the defaults above. "Activity"
  (`Select` like fuel planning's "Fuel Type", `fitnessActivities.map`) in its own `FormGroup` (the
  labels are long), then one `FormGroup` with "Body Weight" (`NumberInputWithIcon
iconType="unit"`, weight symbol) and "Duration" (`HoursMinutesInput`).
- `Report.tsx`: Activity (label, `fullWidth`), MET (`"9.3 MET, code 12050"`), Body Weight
  (`formatBaseValue`), Duration (`formatHoursMinutes`), `ReportDivider`, "Calories Burned"
  (`formatCalories`), `<CalculatorDisclaimer category="fitness" />`.
- `Info.tsx`: the MET definition from the Compendium, the formula with an exact example (running
  6 mph, 9.3 METs, 70 kg, 1 h = 651 kcal), the lb conversion and whole-kcal display, the code
  structure and a list of the 15 activities with METs and codes, accuracy (adults 19–59, measured
  values only, the MET describes the activity, not the person), `<p>
{calculatorDisclaimers.fitness}</p>`, `ReportSource` to pacompendium.com.

## Files to create or change

1. `prisma/schema.prisma`: `enum FitnessActivity { … }`, `type CaloriesBurnedCalculationFormData
{ activity FitnessActivity bodyWeight Float duration Float }`, `model CaloriesBurnedCalculation`,
   `CaloriesBurnedCalculations CaloriesBurnedCalculation[]` on `User`. Run `npx prisma generate`.
2. `constants/data.ts`: `fitnessActivities`. `lib/utils.ts` + test: `FitnessActivity`,
   `getFitnessActivity`, `formatCalories`.
3. `schemas/index.ts` + test.
4. `types/calculations.ts`: `ICaloriesBurnedFormData`, `CaloriesBurnedReportProps` (`met`,
   `calories`), add to `CalculationType`.
5. `lib/calculatorFns.ts` + test: `calculateCaloriesBurned`.
6. `constants/api.ts`: `CALORIES_BURNED_CALCULATIONS_API_URL = '/api/calories-burned-calculations'`,
   `CALORIES_BURNED_CALCULATIONS_QUERY_KEY = 'calories-burned-calculations'`.
7. `constants/calculators.ts`: `{ name: 'Calories Burned Calculator', url:
'calories-burned-calculator', category: 'fitness', description: 'Estimate the calories burned
during an activity, given the activity, your body weight and the duration. Additionally, logged
in users can save their calculations.' }`.
8. `app/api/calories-burned-calculations/route.ts` and `[id]/route.ts`.
9. `app/(calculators)/(fitness)/calories-burned-calculator/`: `page.tsx`, `Calculator.tsx`,
   `Report.tsx`, `Info.tsx`.
10. `README.md` (3 fitness calculators, entry `[27]`); `00-epic.md` (check off 04).

## Test cases

`calculateCaloriesBurned` (`toBeCloseTo(x, 9)`), exact derivations computed in a standalone Python
`decimal` script (`/tmp/calories_burned.py`, not committed):

| Activity        | MET  | Body weight            | Duration  | Calories          |
| --------------- | ---- | ---------------------- | --------- | ----------------- |
| runningModerate | 9.3  | 70 kg                  | 60 min    | 651               |
| swimmingFast    | 9.8  | 70 kg                  | 90 min    | 1,029             |
| weightTraining  | 3.5  | 80 kg                  | 45 min    | 210               |
| runningFast     | 11.8 | 500 kg                 | 1,440 min | 141,600 (maximum) |
| yoga            | 2.3  | 0.01 kg                | 1 min     | 0.000383333…      |
| walkingBrisk    | 4.8  | 150 lb (68.0388555 kg) | 30 min    | 163.2932532       |

- Independent verification: the calories per kg per hour give back each activity's MET; doubling
  the weight or the duration doubles the calories; the script also checks the VO2 route (MET × 3.5
  ml/kg/min, 5 kcal/L) is exactly 1.05 × the result. Inputs are returned unchanged.
- `lib/utils.test.ts`: one test per activity asserting its code, MET and label (page in a
  comment), unique values and codes; the km/h values in the labels come from the script.
  `formatCalories`: `651` → `"651 kcal"`, `1029` → `"1,029 kcal"`, `163.29…` → `"163 kcal"`,
  `141600` → `"141,600 kcal"`, `0.5` → `"1 kcal"`, `210.5` → `"211 kcal"`, NaN → `"0 kcal"`.

Schema: valid input; missing fields; negative fields; unknown activity (`'running'`, `''`,
`'RunningModerate'`, `3`) with one issue; body weight and duration limits at and beyond (0.01 kg
and 500 kg accepted, 0 and 500.01 rejected; 0.01 and 1,440 min accepted, 0 and 1,440.01 rejected);
lb messages (1,102.31 lb accepted, 1,102.32 lb = 500.0039 kg rejected); the form value of 500 kg in
lb accepted; numeric strings coerced.

## Acceptance criteria

- `/calories-burned-calculator` appears in the Fitness section, the category filter and search.
- Every activity's MET and code match the opened Compendium; results match the formula in kg and
  lb; storage is kg and minutes.
- Save, rename, update, import, delete and free-plan limit work. Disclaimer present.
- Lint, typecheck, format check and tests pass.

## Open questions

None. Decided: the 2024 Adult Compendium; the 15 activities above; whole kcal; limits and
defaults as above; km/h added after mph in labels.

**Status: done** (commit "Add calories burned calculator" on
`feature/calories-burned-calculator`).
