# 05 Running Pace Calculator

Epic: `epic/fitness-calculators` (see `00-epic.md`) · Branch: `feature/running-pace-calculator`
(from an up-to-date epic branch after 01–04 are merged; PR into the epic). Last in the epic,
because it extends `lib/units.ts`, Prisma `unitPreferences` and the units modal.

Follow "Adding a calculator" in `AGENTS.md`, and "Adding an aviation calculator" for unit fields
(including its step 2 for the two new unit preferences). This plan only lists what is specific to
this calculator. It mirrors `time-speed-distance-calculator` (`07-time-speed-distance-calculator.md`):
a "Solve for" `RadioGroup`, `z.unknown()` fields checked in `superRefine` only when shown, the
solved field stored as `null`, computed-result limits on `solveFor`, `HoursMinutesInput` for time.

Status: implemented (commits "Add running distance and pace units", "Add running pace
calculator").

## Goal

Given any two of distance, time and pace, calculate the third.

## Decisions

- **Solve for:** pace, time or distance (`RadioGroup`, options `runningPaceSolveForOptions` in
  `constants/data.ts`, Prisma enum `RunningPaceSolveFor`). Hidden and solved fields behave exactly
  as in 07 (typed values kept for the session; solved field saved as `null`; switching clears the
  form errors).
- **Time:** `HoursMinutesInput`, stored in minutes; seconds are entered as decimal minutes in the
  minutes box (30 s = 0.5 min). The report shows `formatHoursMinutesSeconds` (new in
  `lib/utils.ts`, tested): whole seconds, halves up, `27.5` → `"0 h 27 min 30 s"`,
  59 min 59.6 s → `"1 h 0 min 0 s"`, `NaN` → `"0 h 0 min 0 s"`.
- **Units:** two new unit preferences (separate selects in the units modal):
  `runningDistance` ("Running distance": `km` base/default, `mi`) and `pace` ("Pace": `minkm`
  min/km base/default, `minmi` min/mi). 1 mi = 1.609344 km exactly (NIST SP 811 App. B.9,
  opened: "mile (mi) → kilometer (km) 1.609 344"), reusing `MILE_IN_METRES`; min/mi = min/km ×
  1.609344. Both show 2 decimals. The aviation `distance` quantity is unchanged.
- **Pace input:** decimal minutes with the pace unit symbol (`NumberInputWithIcon
iconType="unit"`, `getUnitSymbol('pace', units.pace)`), e.g. 5.5 = 5 min 30 s.
- **Pace display:** `formatMinutesSeconds(pace in the user's unit × 60)` plus `" /km"` or
  `" /mi"` (a typed `Record<UnitValue<'pace'>, string>` in `Report.tsx`): `"5 min 30 s /km"`.
  Whole seconds, so 5 min 59.6 s → `"6 min 0 s /km"`; 5 min/km in min/mi → `"8 min 3 s /mi"`
  (482.8032 s). No new `formatPace` helper.
- **No race time prediction** (Riegel or similar) in the first version.
- **Limits (base units), confirmed:** distance > 0 and ≤ 500 km (shown 310.68 mi); time > 0 and
  ≤ 1,440 min (24 h, as 07); pace ≥ 1 and ≤ 30 min/km (shown 1.61–48.28 min/mi; track races
  are faster than 2 min/km). **Computed results** stay within the same limits, rejected on
  `solveFor` (first exceeded only): `"The resulting pace would be faster than 1.00 min/km"`,
  `"… slower than 30.00 min/km"`, `"The resulting distance would exceed 500.00 km"`, `"The
resulting time would exceed 24 h"`.
- **Defaults, confirmed:** `{ solveFor: 'pace', distance: 10, time: 50, pace: null }` (5 min 0 s
  /km).
- **Rules of thumb:** none.

## Scope

- Full-stack calculator (Prisma model, API routes, save, rename, update, import, delete, free-plan
  limit, tests).
- `runningDistance` and `pace` unit preferences.

## Out of scope

- Race time prediction, splits table, race distance presets (5K, 10K, half, marathon), speed
  output (km/h), treadmill incline, elevation.

## Inputs and outputs (base units)

| Field              | Base unit | Preference      | Notes                            |
| ------------------ | --------- | --------------- | -------------------------------- |
| `solveFor` (input) | —         | none            | `'pace' \| 'time' \| 'distance'` |
| `distance` (input) | km        | runningDistance | `null` when solved; > 0, ≤ 500   |
| `time` (input)     | minutes   | none            | `null` when solved; > 0, ≤ 1,440 |
| `pace` (input)     | min/km    | pace            | `null` when solved; 1–30         |
| report `distance`  | km        | runningDistance | always filled                    |
| report `time`      | minutes   | none            | always filled                    |
| report `pace`      | min/km    | pace            | always filled                    |

`runningPaceUnitFields`: `{ distance: 'runningDistance', pace: 'pace' }`.

## Formulas

Exact relations by definition (km, minutes, min/km):

- pace: `pace = time / distance`
- time: `time = pace × distance`
- distance: `distance = time / pace`

Unit factors: 1 mi = 1.609344 km exactly (NIST SP 811, Appendix B.9, opened). The marathon
distance is not used (no race presets), so it wasn't verified.

## Zod schema rules (`schemas/index.ts`)

- `createRunningPaceFormDataSchema(units)`, as 07: `solveFor` `z.enum` (`"Solve for must be pace,
time or distance"`); `distance`, `time`, `pace` as `z.unknown()`; `superRefine` checks only the
  two given fields, in form order (distance, time, pace), so issues are listed as the inputs
  appear (empty → `"Distance is required"`; `unitNumberFieldSchema` for distance (`min: 0,
minExclusive`, `max: 500`) and pace (`min: 1, max: 30`) with messages in the user's unit, e.g.
  `"Pace cannot be lower than 1.61 min/mi"`; time as 07, `"Time cannot be greater than 24 h"`);
  then the solved value (`calculateRunningPace`, relative tolerance `UNIT_LIMIT_TOLERANCE`) → path
  `solveFor`, first exceeded limit only, shown with `createUnitLimits` `formatShownMin/Max`.
- `.transform`: the solved field `null`. `POST` saves `null` as `?? undefined`; `PUT` replaces the
  whole `formData`.

## UI

- `Calculator.tsx`: module-level `runningPaceUnitFields`; defaults (base units)
  `{ solveFor: 'pace', distance: 10, time: 50, pace: null }`. `RadioGroup` at the top (07,
  `clearErrors` on change). Inputs in a `FormGroup`: "Distance" (`NumberInputWithIcon
iconType="unit"`, running distance symbol), "Time" (`HoursMinutesInput`), "Pace"
  (`NumberInputWithIcon iconType="unit"`, pace symbol); the solved input is not rendered.
- `Report.tsx`: the two given values, `ReportDivider`, the solved value (`formatBaseValue` for
  distance, `formatHoursMinutesSeconds` for time, `formatMinutesSeconds` + `" /km"`/`" /mi"` for
  pace), `<CalculatorDisclaimer category="fitness" />`.
- `Info.tsx`: the three relations with exact examples (10 km in 50 min = 5 min 0 s /km; 5 km at
  5.5 min/km = 27.5 min; 60 min at 4 min/km = 15 km), entering seconds as decimal minutes,
  km ↔ mi (5 min/km = 8.04672 min/mi), `<p>{calculatorDisclaimers.fitness}</p>`, `ReportSource`
  (NIST Guide to the SI, Appendix B.9).
- Units modal: unchanged code; with 11 quantities, "Pace" sits alone (full width) in the last row.

## Files created or changed

1. `prisma/schema.prisma`: `runningDistance String?` and `pace String?` on `unitPreferences`;
   `enum RunningPaceSolveFor { pace time distance }`; `type RunningPaceCalculationFormData {
solveFor RunningPaceSolveFor distance Float? time Float? pace Float? }`, `model
RunningPaceCalculation`, `RunningPaceCalculations RunningPaceCalculation[]` on `User`.
2. `lib/units.ts` + test: `runningDistance` (`km`, `mi`) and `pace` (`minkm`, `minmi`) in
   `unitQuantities`, `unitOptions`, `unitFractionDigits` (2), `BASE_UNITS`; `unitPreferencesSchema`
   (`"Invalid runningDistance unit"`, `"Invalid pace unit"`); every fixture listing all units
   (`lib/queryFns/auth.test.ts`, units and schema tests).
3. `constants/data.ts`: `runningPaceSolveForOptions`.
4. `lib/utils.ts` + test: `formatHoursMinutesSeconds(minutes)`.
5. `schemas/index.ts` + test.
6. `types/calculations.ts`: `IRunningPaceFormData`, `RunningPaceReportProps`, added to
   `CalculationType`.
7. `lib/calculatorFns.ts` + test: `calculateRunningPace`.
8. `constants/api.ts`: `RUNNING_PACE_CALCULATIONS_API_URL = '/api/running-pace-calculations'`,
   `RUNNING_PACE_CALCULATIONS_QUERY_KEY = 'running-pace-calculations'`.
9. `constants/calculators.ts`: `{ name: 'Running Pace Calculator', url:
'running-pace-calculator', category: 'fitness', description: 'Calculate your running pace, time
or distance, given the other two. Additionally, logged in users can save their calculations.' }`.
10. `app/api/running-pace-calculations/route.ts` and `[id]/route.ts`.
11. `app/(calculators)/(fitness)/running-pace-calculator/`: `page.tsx`, `Calculator.tsx`,
    `Report.tsx`, `Info.tsx`.
12. `README.md` (4 fitness calculators, units sentence, entry `[28]`); `AGENTS.md` units lists;
    `00-epic.md` (check off 05).

## Test cases

Expected values from `/tmp/running_pace.py` (Python `decimal`). `calculateRunningPace`:

| Solve for | Distance | Time   | Pace       | Result   |
| --------- | -------- | ------ | ---------- | -------- |
| pace      | 10 km    | 50 min | —          | 5 min/km |
| time      | 5 km     | —      | 5.5 min/km | 27.5 min |
| distance  | —        | 60 min | 4 min/km   | 15 km    |

- The solved field's value is ignored; inputs are returned unchanged.
- Independent check: 21.0824064 km in 120 min → 5.691949852556 min/km, fed back as
  distance = time / pace and time = pace × distance, reproduces the inputs.
- Units: 13.1 mi (21.0824064 km) in 120 min → 9.160305343511 min/mi (= 120 / 13.1); 10 km at
  8.04672 min/mi → 50 min.

`formatHoursMinutesSeconds`: `27.5` → `"0 h 27 min 30 s"`, `90`, `1440`, `0`, 59 min 59.6 s →
`"1 h 0 min 0 s"`, 59 min 59.4 s → `"0 h 59 min 59 s"`, `0.004` → `"0 h 0 min 0 s"`, `NaN`.

Schema, for all three modes: valid input (solved field `null`); hidden values ignored; missing
given fields; both given fields invalid; given-field limits at and beyond in base units, mi and
min/mi (310.68/310.69 mi, 1.61/1.60 and 48.28/48.29 min/mi); solved-value limits at and beyond on
`solveFor` (pace 50 km in 50/49.99 min and 48/47.99 km in 1,440 min; distance 1,440 min at
2.88/2.87 min/km; time 500 km at 2.88/2.89 min/km); no solved-value message when a given field
failed; imported limit values in every unit; unknown `solveFor`; numeric strings coerced.

## Acceptance criteria

- `/running-pace-calculator` appears in the Fitness section, the category filter and search.
- Each mode matches the exact examples in km and mi, min/km and min/mi; storage is base units with
  the solved field `null`.
- Save, rename, update, import, delete and free-plan limit work. Disclaimer present.
- Lint, typecheck, format check and tests pass.

## Decided questions

1. **Units:** two separate preferences, `runningDistance` (km, mi) and `pace` (min/km, min/mi)
   (option b1); the aviation `distance` is unchanged. A pace derived from the distance preference
   was rejected (no precedent in `useCalculator`).
2. **Pace input:** decimal minutes with the unit symbol (no `HoursMinutesInput` change).
3. **Pace format:** `formatMinutesSeconds` with `" /km"`/`" /mi"` (`"5 min 30 s /km"`), no new
   helper.
4. **Time display:** new `formatHoursMinutesSeconds` (`"0 h 27 min 30 s"`).
5. **Limits and defaults:** as above; fastest pace 1 min/km instead of the proposed 2.
