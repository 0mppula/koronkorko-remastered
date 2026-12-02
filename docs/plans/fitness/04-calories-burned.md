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
- **Activities:** a short list (about 10–15) in `constants/data.ts`, each with `value`, `label`,
  `met` and `compendiumCode`. Every MET value and code is **to verify** until checked against the
  opened Compendium; nothing is filled in from memory.
- **Limits (base units), proposed, to confirm:** body weight > 0 and ≤ 500 kg; duration > 0 and
  ≤ 1,440 min (24 h, as fuel planning's flight time). **Computed results** stay finite and positive
  for these limits; no extra check.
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
| `bodyWeight` (input) | kg        | weight     | > 0, ≤ 500 (proposed)                       |
| `duration` (input)   | minutes   | none       | > 0, ≤ 1,440; entered as hours + minutes    |
| report `met`         | MET       | none       | from the activity                           |
| report `calories`    | kcal      | none       | `met × bodyWeight × duration / 60`          |

`caloriesBurnedUnitFields`: `{ bodyWeight: 'weight' }`.

## Activities (`constants/data.ts`)

`fitnessActivities` (`as const`, like `fuelTypes`): entries
`{ value: 'walkingModerate', label: 'Walking (moderate pace)', met, compendiumCode }`, with a
one-line comment citing the Compendium edition, table and page. `met` and `compendiumCode` are
filled in only from the opened source.

Candidate activities (labels follow the opened Compendium's descriptions, including any speed):
walking (moderate), walking (brisk), hiking, running (general), cycling (leisure), cycling
(vigorous), swimming (freestyle), rowing machine, elliptical trainer, weight training (general),
yoga, aerobic dance, jump rope, tennis, soccer. The final list is an open question.

`lib/utils.ts`: `getFitnessActivity(value)` / `getFitnessActivityLabel(value)` like
`getFuelTypeLabel`; `FitnessActivity` type from the list. Prisma `enum FitnessActivity { … }` with
the same values, so the generated type matches the zod enum (as `FuelType`).

## Formulas

Sources, **to verify** (not opened):

- Compendium of Physical Activities: Ainsworth et al. (2011), "2011 Compendium of Physical
  Activities: a second update of codes and MET values"; and/or the 2024 Adult Compendium of
  Physical Activities (Herrmann et al.). The definition of 1 MET and the conversion
  `kcal = MET × kg × h` must be quoted from the opened source.

- `calories = met × bodyWeight × duration / 60` (kg, minutes).

## Zod schema rules (`schemas/index.ts`)

- `createCaloriesBurnedFormDataSchema(units)`:
    - `activity`: `z.enum` from `fitnessActivities`, message `"Choose an activity from the list"`.
    - `bodyWeight`: `unitNumberFieldSchema('Body weight', 'weight', units.weight, { min: 0,
minExclusive: true, max: 500 })` (`"Body weight cannot be greater than 1,102.31 lb"`).
    - `duration`: `numberFieldSchema('Duration').gt(0, { message: 'Duration must be greater than
0' }).max(1440, { message: 'Duration cannot be greater than 24 h' })` (as 07's time).
- No cross-field checks or `.transform`.
- `caloriesBurnedFormDataSchema = createCaloriesBurnedFormDataSchema(BASE_UNITS)`.

## UI

- `Calculator.tsx`: module-level `caloriesBurnedUnitFields`; defaults (base units)
  `{ activity: <first activity>, bodyWeight: 70, duration: 60 }` (proposed). Inputs: "Activity"
  (`Select` like fuel planning's "Fuel Type", `fitnessActivities.map`), one `FormGroup` with "Body
  Weight" (`NumberInputWithIcon iconType="unit"`, weight symbol) and "Duration"
  (`HoursMinutesInput`).
- `Report.tsx`: Activity with its MET (e.g. `"Running (general), <met> MET"`), Body Weight
  (`formatBaseValue`), Duration (`formatHoursMinutes`), `ReportDivider`, "Calories Burned" (whole
  kcal, fixed `en-US`, e.g. `"420 kcal"`), `<CalculatorDisclaimer category="fitness" />`.
- `Info.tsx`: what a MET is and the formula (quoted from the opened source), what the source says
  about the accuracy and population of its values, the Compendium codes, `<p>
{calculatorDisclaimers.fitness}</p>`, `ReportSource` to the Compendium.

## Files to create or change

1. `prisma/schema.prisma`: `enum FitnessActivity { … }`, `type CaloriesBurnedCalculationFormData
{ activity FitnessActivity bodyWeight Float duration Float }`, `model CaloriesBurnedCalculation`,
   `CaloriesBurnedCalculations CaloriesBurnedCalculation[]` on `User`. Run `npx prisma generate`.
2. `constants/data.ts`: `fitnessActivities`. `lib/utils.ts` + test: `FitnessActivity`,
   `getFitnessActivity`, `getFitnessActivityLabel`.
3. `schemas/index.ts` + test.
4. `types/calculations.ts`: `ICaloriesBurnedFormData`, `CaloriesBurnedReportProps`, add to
   `CalculationType`.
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
10. `README.md` fitness entry; `00-epic.md` (check off 04).

## Test cases

`calculateCaloriesBurned` (`toBeCloseTo(x, 6)`), exact derivations from the formula with each
activity's `met` read from `fitnessActivities` (so the test doesn't hard-code unverified values):

| Body weight          | Duration | Calories    | Method           |
| -------------------- | -------- | ----------- | ---------------- |
| 70 kg                | 60 min   | `70 × met`  | exact derivation |
| 70 kg                | 90 min   | `105 × met` | exact derivation |
| `70 / 0.45359237` lb | 60 min   | `70 × met`  | unit conversion  |

- Once the Compendium is opened, add one test per activity asserting its `met` and
  `compendiumCode` against the source (table and page in a comment), and a worked example if the
  source gives one.
- Independent verification: doubling the duration or the body weight doubles the calories;
  `calories / (kg × h)` returns the activity's MET.

Schema: valid input; missing fields; unknown activity rejected; body weight and duration limits
at and beyond (messages in lb); numeric strings coerced.

## Acceptance criteria

- `/calories-burned-calculator` appears in the Fitness section, the category filter and search.
- Every activity's MET and code match the opened Compendium; results match the formula in kg and
  lb; storage is kg and minutes.
- Save, rename, update, import, delete and free-plan limit work. Disclaimer present.
- Lint, typecheck, format check and tests pass.

## Open questions

1. **Compendium edition:** the 2024 Adult Compendium **(recommended)**, current, to open; or
   the 2011 Compendium.
2. **Activity list:** the candidates above (15), trimmed to about 10–15 once their exact
   Compendium descriptions are known **(recommended)**, or a different selection.
3. **Calories display:** whole kcal **(recommended)** or 1 decimal.
4. **Limits and defaults** as proposed above?
