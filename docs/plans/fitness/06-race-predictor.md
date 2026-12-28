# 06 Race Predictor

- Branch: `feature/race-predictor` (from an up-to-date `epic/super-app`, PR into it) · Size: M
- Depends on: [platform/06](../platform/06-split-by-area.md) · Can run alongside: aviation, 09, 11
- Status: not started

Follow "Adding a fitness calculator" in `AGENTS.md` and the [shared design](../platform/00-epic.md).
Mirror [05](05-running-pace.md). `<x>` is `race-predictor`, `<id>` is `racePredictor`.

## Goal

From one race result, a runner gets the likely time and pace for another distance, and the times to
pass on the way.

## Decisions

- **Formula:** `T2 = T1 × (D2 / D1)^1.06`, known as Riegel's formula.
- **Say how good it is.** A study of recreational runners found that it works well up to the half
  marathon and gives marathon times that are too fast. For distances above a half marathon the
  report shows this sentence. The number isn't corrected by a guess of ours.
- **Common distances as a list, plus "Other":** 5 km, 10 km, half marathon (21.0975 km), marathon
  (42.195 km), 1 mile, 5 miles, 10 miles.
- **Even pace for the splits**, every 5 km, or every 5 miles for users of miles, plus the finish.
- **Seconds matter here.** A new input with hours, minutes and seconds.

## Scope

A calculator with saving, opening and sharing; `DurationInput`.

## Out of scope

- Predictions from several races, hills, heat, training plans, other sports, changing the exponent.

## Inputs and results

| Field            | Base unit | Limits              |
| ---------------- | --------- | ------------------- |
| `raceDistance`   | km        | 1 to 100            |
| `raceTime`       | min       | above 0, up to 24 h |
| `targetDistance` | km        | 1 to 100            |

- The pace of the race must be within the limits of the pace calculator (1 to 30 min/km) →
  `raceTime`: "This time doesn't fit the distance. Check both values."
- The predicted time must be below 24 h → `targetDistance`.
- The two selects are part of the form only: they set the distance. When a saved record is opened,
  the select shows the matching distance or "Other".

Report: predicted time (whole seconds), pace, the race's own pace, the splits table (at most 20
rows; from 100 km on every 5 km gives exactly 20).

## `DurationInput`

`components/Form/DurationInput.tsx`, value in minutes as in `HoursMinutesInput`: three boxes h, min,
s, with a label for each, whole numbers, seconds up to 59 after leaving the field (90 s becomes 1
min 30 s). Pasting `1:45:30` or `45:30` into the first box fills all of them (`parseDuration` in
`lib/utils.ts`, tested). An empty input stays empty and is an error, not 0.

Use it in the running pace calculator too, where `HoursMinutesInput` can't take seconds today. That
is a visible improvement for an existing calculator, so check that its saved times still open.

## Texts

- `calculators.racePredictor`: "Race Time Predictor" · "Predict your finish time and pace for
  another distance from a race you have run. Additionally, logged in users can save their
  calculations."
- `fitness.racePredictor`: "Your race", "Distance", "Time", "Predict", "Predicted time", "Pace",
  "Pace in your race", "Splits at an even pace", "Other distance", `longDistance` "For distances
  above a half marathon this formula often gives times that are too fast, especially if you run few
  kilometres a week."
- `infoFitness.racePredictor`: the formula, the first example, what the exponent means ("Twice the
  distance takes about 2.08 times as long": 2^1.06 = 2.0849), the two studies, and "A prediction is
  not a goal for every day."
- Terms: fi "väliajat" (splits), "puolimaraton", "maraton"; sv "mellantider", "halvmaraton",
  "maraton".

## Sources, opened on 2026-12-28

- Drake, Finke and Ferguson, "Modelling human endurance: power laws vs critical power", European
  Journal of Applied Physiology, 2023, doi 10.1007/s00421-023-05274-5: the calculator with the fixed
  exponent 1.06, and Riegel (1977, 1981) as its origin.
- Vickers and Vertosick, "An empirical study of race times in recreational endurance runners", BMC
  Sports Science, Medicine and Rehabilitation, 2016, doi 10.1186/s13102-016-0052-y: good up to the
  half marathon, too fast for the marathon. It tested the exponent 1.07.
- Riegel's own article could not be opened. Don't cite it as read.

## Files to create or change

The list "A new calculator after platform/06"; `components/Form/DurationInput.tsx`, `lib/utils.ts`
(`parseDuration`, a formatter with seconds if none exists), the running pace form.

## Test cases

Computed in Python with `decimal`:

| Race                  | Target        | Time (min) | Shown   | Pace (min/km) |
| --------------------- | ------------- | ---------- | ------- | ------------- |
| 10 km in 50:00        | half marathon | 110.320154 | 1:50:19 | 5.229063      |
| 10 km in 50:00        | marathon      | 230.009967 | 3:50:01 | 5.451119      |
| 5 km in 25:00         | 10 km         | 52.123288  | 0:52:07 | 5.212329      |
| half marathon in 1:45 | marathon      | 218.917810 | 3:38:55 | 5.188241      |
| 10 km in 50:00        | 5 km          | 23.981603  | 0:23:59 | 4.796321      |

- Splits of the first row: 5 km 0:26:09, 10 km 0:52:17, 15 km 1:18:26, 20 km 1:44:35, finish
  1:50:19.
- Predicting back gives the race's time. The same distance gives the same time.
- `parseDuration`: `1:45:30`, `45:30`, `0:05` work; `1:75:00`, `abc`, `-1:00`, `1:2:3:4` give
  `null`.

## Acceptance criteria

- The table on the page, and with miles.
- Typing 0 h 90 min 75 s becomes 1 h 31 min 15 s.
- The sentence about long distances appears for the marathon and not for 10 km.
- Saved running pace calculations open unchanged.

## Open questions

None.
