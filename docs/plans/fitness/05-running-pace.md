# 05 Running Pace Calculator

Epic: `epic/fitness-calculators` (see `00-epic.md`) · Branch: `feature/running-pace-calculator`
(from an up-to-date epic branch after 01–04 are merged; PR into the epic). Last in the epic,
because it may extend `lib/units.ts`, Prisma `unitPreferences` and the units modal.

Follow "Adding a calculator" in `AGENTS.md`, and "Adding an aviation calculator" for unit fields
(and its step 2 if a unit preference is added). This plan only lists what is specific to this
calculator. It mirrors `time-speed-distance-calculator` (`07-time-speed-distance-calculator.md`):
a "Solve for" `RadioGroup`, `z.unknown()` fields checked in `superRefine` only when shown, the
solved field stored as `null`, computed-result limits on `solveFor`, `HoursMinutesInput` for time.

## Goal

Given any two of distance, time and pace, calculate the third.

## Decisions

- **Solve for:** pace, time or distance (`RadioGroup`, options `runningPaceSolveForOptions` in
  `constants/data.ts`, Prisma enum `RunningPaceSolveFor`). Hidden and solved fields behave exactly
  as in 07 (typed values kept for the session; solved field saved as `null`; switching clears the
  form errors).
- **Time:** `HoursMinutesInput`, stored in minutes; seconds are entered as decimal minutes in the
  minutes box (30 s = 0.5 min). The report format is open question 4 (`formatHoursMinutes`
  rounds to whole minutes).
- **Pace display:** e.g. `5:30 /km`. `formatMinutesSeconds` returns `"5 min 30 s"`, so this needs a
  new `formatPace` in `lib/utils.ts` with tests (open question 3).
- **No race time prediction** (Riegel or similar) in the first version.
- **Limits (base units), proposed, to confirm:** distance > 0 and ≤ 500 km; time > 0 and ≤ 1,440
  min (24 h, as 07); pace ≥ 2:00 and ≤ 30:00 per km. **Computed results** must stay within the
  same limits, rejected on `solveFor` (first exceeded only), e.g. `"The resulting pace would be
faster than 2:00 /km"`.
- **Rules of thumb:** none.

## Scope

- Full-stack calculator (Prisma model, API routes, save, rename, update, import, delete, free-plan
  limit, tests).
- Depending on open question 1: a running distance (and pace) unit preference.

## Out of scope

- Race time prediction, splits table, race distance presets (5K, 10K, half, marathon), speed
  output (km/h), treadmill incline, elevation.

## Inputs and outputs (base units)

Assuming open question 1 (b1) and 2 (b); adjust after the decision.

| Field              | Base unit | Preference      | Notes                            |
| ------------------ | --------- | --------------- | -------------------------------- |
| `solveFor` (input) | —         | none            | `'pace' \| 'time' \| 'distance'` |
| `distance` (input) | km        | runningDistance | `null` when solved; > 0, ≤ 500   |
| `time` (input)     | minutes   | none            | `null` when solved; > 0, ≤ 1,440 |
| `pace` (input)     | s/km      | pace            | `null` when solved; 120–1,800    |
| report `distance`  | km        | runningDistance | always filled                    |
| report `time`      | minutes   | none            | always filled                    |
| report `pace`      | s/km      | pace            | always filled                    |

`runningPaceUnitFields`: `{ distance: 'runningDistance', pace: 'pace' }`.

## Formulas

Exact relations (no source needed beyond the definitions; km, minutes, s/km):

- pace: `pace = 60 × time / distance`
- time: `time = pace × distance / 60`
- distance: `distance = 60 × time / pace`

Unit factors: 1 mi = 1.609344 km exactly (NIST SP 811, Appendix B.9, as cited in 07). The
marathon distance (42.195 km) is **to verify** against World Athletics rules before it is used in
`Info.tsx` or tests.

## Zod schema rules (`schemas/index.ts`)

- `createRunningPaceFormDataSchema(units)`, as 07: `solveFor` `z.enum`; `distance`, `time`,
  `pace` as `z.unknown()`; `superRefine` checks only the two given fields (empty → `"Distance is
required"`; `unitNumberFieldSchema` for distance and pace with limits in base units and messages
  in the user's unit; time as 07, `"Time cannot be greater than 24 h"`); then the solved value
  (run `calculateRunningPace`, same tolerance) → path `solveFor`, first exceeded limit only.
- Pace messages use the pace format (`"Pace must be at least 2:00 /km"`), which `createUnitLimits`
  doesn't produce (it formats numbers with the unit symbol); either format the limit with
  `formatPace` in the message or show decimal values. Decide with open question 3.
- `.transform`: the solved field `null`. `POST` saves `null` as `?? undefined`; `PUT` replaces the
  whole `formData`.

## UI

- `Calculator.tsx`: module-level `runningPaceUnitFields`; defaults (base units)
  `{ solveFor: 'pace', distance: 10, time: 50, pace: null }` (proposed). `RadioGroup` at the top
  (07). Inputs: "Distance" (`NumberInputWithIcon iconType="unit"`, distance symbol), "Time"
  (`HoursMinutesInput`), "Pace" (open question 2), solved input not rendered.
- `Report.tsx`: the two given values, `ReportDivider`, the solved value (`formatBaseValue` for
  distance, time per open question 4, `formatPace` for pace), `<CalculatorDisclaimer
category="fitness" />`.
- `Info.tsx`: the three relations with an exact example (10 km in 50 min = 5:00 /km), converting
  pace between km and mi, `<p>{calculatorDisclaimers.fitness}</p>`, `ReportSource`.

## Files to create or change

1. `prisma/schema.prisma`: (if decided) `runningDistance String?` and `pace String?` on
   `unitPreferences`; `enum RunningPaceSolveFor { pace time distance }`; `type
RunningPaceCalculationFormData { solveFor RunningPaceSolveFor distance Float? time Float? pace
Float? }`, `model RunningPaceCalculation`, `RunningPaceCalculations RunningPaceCalculation[]` on
   `User`. Run `npx prisma generate`.
2. `lib/units.ts` + test (if decided): `runningDistance` (km base, mi) and `pace` (s/km base,
   s/mi = s/km × 1.609344) in `unitQuantities`, `unitOptions`, `unitFractionDigits`,
   `BASE_UNITS`; `unitPreferencesSchema`; every fixture listing all units
   (`lib/queryFns/auth.test.ts`, units and schema tests). The units modal picks them up.
3. `constants/data.ts`: `runningPaceSolveForOptions`.
4. `lib/utils.ts` + test: `formatPace(seconds, symbol)` (rounded to whole seconds like
   `formatMinutesSeconds`: `330` → `"5:30 /km"`, `359.6` → `"6:00 /km"`).
5. `components/Form/HoursMinutesInput.tsx` (only if open question 2 (b)): optional props for the
   two symbols and the second box's `aria-label` (defaults `h`, `min`, "Minutes"), so existing
   uses are unchanged.
6. `schemas/index.ts` + test.
7. `types/calculations.ts`: `IRunningPaceFormData`, `RunningPaceReportProps`, add to
   `CalculationType`.
8. `lib/calculatorFns.ts` + test: `calculateRunningPace`.
9. `constants/api.ts`: `RUNNING_PACE_CALCULATIONS_API_URL = '/api/running-pace-calculations'`,
   `RUNNING_PACE_CALCULATIONS_QUERY_KEY = 'running-pace-calculations'`.
10. `constants/calculators.ts`: `{ name: 'Running Pace Calculator', url:
'running-pace-calculator', category: 'fitness', description: 'Calculate your running pace, time
or distance, given the other two. Additionally, logged in users can save their calculations.' }`.
11. `app/api/running-pace-calculations/route.ts` and `[id]/route.ts`.
12. `app/(calculators)/(fitness)/running-pace-calculator/`: `page.tsx`, `Calculator.tsx`,
    `Report.tsx`, `Info.tsx`.
13. `README.md` fitness entry (and the units sentence, if a preference is added); `AGENTS.md` units
    list (if added); `00-epic.md` (check off 05).

## Test cases

`calculateRunningPace` (`toBeCloseTo(x, 6)`), exact derivations:

| Solve for | Distance | Time   | Pace     | Result          |
| --------- | -------- | ------ | -------- | --------------- |
| pace      | 10 km    | 50 min | —        | 300 s/km (5:00) |
| time      | 5 km     | —      | 330 s/km | 27.5 min        |
| distance  | —        | 60 min | 240 s/km | 15 km           |

- The solved field's value is ignored; inputs are returned unchanged.
- Independent check: each result fed back in the other two modes reproduces the inputs.
- Units: 6.2137… mi (`10 / 1.609344`) in 50 min → 482.8032 s/mi (`300 × 1.609344`).

`formatPace`: whole-second rounding, `59.6 s` → `"1:00"`, `NaN` like the other formatters.

Schema, for all three modes: valid input (solved field `null`); missing given fields; given-field
limits at and beyond (messages in mi if added); solved-value limits at and beyond on `solveFor`;
no solved-value message when a given field failed; unknown `solveFor`; numeric strings coerced.

## Acceptance criteria

- `/running-pace-calculator` appears in the Fitness section, the category filter and search.
- Each mode matches the exact examples in every distance unit offered; storage is base units with
  the solved field `null`.
- Save, rename, update, import, delete and free-plan limit work. Disclaimer present.
- Lint, typecheck, format check and tests pass.

## Open questions

1. **Running distance unit** (pace unit follows):
    - (a) Reuse `distance` as is (NM default, km, SM). Pace per NM makes no sense for running, and
      the labels are aviation ones. Not recommended.
    - (b) New unit preferences following AGENTS.md's unit steps:
        - (b1) two quantities, `runningDistance` (km, mi) and `pace` (min/km, min/mi), each its
          own select in the units modal (no shared-code change; the two can differ)
          **(recommended)**.
        - (b2) one `runningDistance` quantity with pace derived from it (needs a shared change in
          `UnitFields`/`useCalculator` for a reciprocal unit; new pattern).
    - (c) Fixed km and min/km (no unit work; excludes mile users).
2. **How pace is entered:**
    - (a) Decimal minutes with a fixed symbol (`NumberInputWithIcon iconType="unit"
unitSymbol="min/km"`, 5.5 = 5:30). No component change, but unusual for runners.
    - (b) Minutes + seconds boxes: `HoursMinutesInput` with optional symbol props (`min`, `s`),
      value in seconds; same look and behaviour as the time input **(recommended)**: reuses an
      existing component; small shared change.
3. **Pace format:** a new `formatPace` (`"5:30 /km"`) **(recommended)**, or the existing
   `formatMinutesSeconds` with the unit (`"5 min 30 s /km"`, no new helper).
4. **Time display:** `formatHoursMinutes` rounds to whole minutes, which hides seconds (50 min 30 s
   → `"0 h 51 min"`). Options: show time with a new `h:mm:ss` formatter (with tests)
   **(recommended)**, or keep `formatHoursMinutes`. Related: `HoursMinutesInput` shows the minutes
   box with 2 decimals after a split, so 20 s appears as `0.33` min (the typed value stays exact).
5. **Limits and defaults** as proposed above?
