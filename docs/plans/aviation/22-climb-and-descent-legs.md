# 22 Climb and Descent in the Navigation Log

- Branch: `feature/climb-and-descent-legs` (from an up-to-date `epic/super-app`, PR into it) · Size:
  M
- Depends on: 14 · Can run alongside: 15 to 21, fitness
- Status: not started

Extends [14](14-practice-navigation-log.md) by the rules of the
[shared design](../platform/00-epic.md).

## Goal

The log also counts the climb after takeoff and the descent before landing, with their own time,
distance and fuel.

## Decisions

- **The climb is part of the first leg, the descent of the last one.** The rest of that leg is flown
  in cruise. The user adds no extra legs.
- **One average speed, rate and fuel burn per phase.** Handbooks give tables; the Info page says how
  to take an average.
- **Same course and wind as the leg.** Wind changes with height, but one wind per leg is what
  students use.
- **If a phase is longer than its leg, that is an error** with a clear way out, not a guess over two
  legs.
- **Both are optional.** Older logs open and give the same result.

## Scope

Two optional blocks, the calculation, rows and working.

## Out of scope

- Climbs in steps, tables from the handbook, level-offs, density altitude.

## Inputs

`climb` and `descent`, each `null` or all four filled:

| Field          | Unit   | Limits                |
| -------------- | ------ | --------------------- |
| `height`       | ft     | above 0, up to 60,000 |
| `rate`         | ft/min | above 0, up to 6,000  |
| `trueAirspeed` | kt     | above 0, up to 600    |
| `fuelBurnRate` | L/h    | as fuel planning      |

## Calculation

- `time = height / rate`; groundspeed from the wind triangle with the phase's airspeed on the leg's
  course; `distance = groundspeed × time / 60`; `fuel = burn × time / 60`.
- Leg 1 in cruise: `distance − climb.distance`. Last leg: `distance − descent.distance`. With a
  single leg, both.
- If the rest is below 0 (with the usual tolerance) → `climb.height` or `descent.height`: "The climb
  is longer than the first leg. Make the leg longer or join it with the next one." With one leg and
  both phases: "Climb and descent together are longer than the leg."
- The wind check of the wind triangle runs for the phase's airspeed too: strong wind may stop a slow
  climb although cruise is fine.

`legResults[]` get `climb` and `descent` parts; the leg's time and fuel include them; heading and
groundspeed are shown for each part.

## UI

- Two closed sections below the aircraft values: "Climb (optional)", "Descent (optional)". They open
  when a loaded log uses them. "Remove" empties the four fields.
- The table shows "Climb" above leg 1 and "Descent" below the last one as rows of their own, then
  "Leg 1, cruise".
- The working has lines for the phase: time, groundspeed, distance, fuel.
- `climbNote` of 14 is shown only when neither is filled.

## Texts

"Climb (optional)", "Descent (optional)", "Height to climb", "Height to descend", "Average rate of
climb", "Average rate of descent", "Average true airspeed", "Average fuel burn", "Top of climb after
{distance}", "Start the descent {distance} before the end", the error messages above, `averageHint`
"Use the average between start and cruise altitude." Terms: fi "nousu", "liuku" isn't right for a
descent with power, use "laskeutuminen"; sv "stigning", "plané" isn't right either, use "sjunk" or
"nedstigning" as the glossary decides.

## Files to create or change

`schemas/aviation.ts`, `lib/calculatorFns/aviation.ts`, `lib/reportRows/aviation.ts` with tests; the
log's form, report and Info; messages; the epic.

## Test cases

The three legs of 14, with a climb of 3,000 ft at 500 ft/min, 75 kt, 40 L/h, and a descent of 3,000
ft at 500 ft/min, 100 kt, 22 L/h. Computed in Python by adding vectors:

| Part          | Groundspeed | Distance  | Time      | Fuel      |
| ------------- | ----------- | --------- | --------- | --------- |
| Climb         | 77.469459   | 7.746946  | 6         | 4         |
| Leg 1, cruise | 102.827079  | 34.253054 | 19.986790 | 9.993395  |
| Leg 2         | 114.738188  | 30        | 15.687889 | 7.843945  |
| Leg 3, cruise | 82.956800   | 46.704320 | 33.779741 | 16.889870 |
| Descent       | 82.956800   | 8.295680  | 6         | 2.2       |
| Total         | –           | 127       | 81.454420 | 40.927210 |

- The distances add up to the legs' distances.
- A first leg of 7 NM: the error. A first leg of exactly the climb's distance: allowed, cruise part
  0 and not shown.
- One leg with both phases, too short: the third message.
- Three of four fields filled: the fourth is required.
- A log saved by 14 gives the same result as before.

## Acceptance criteria

- The table above on the page, and in km/h, km and m/s.
- Removing both phases gives the results of 14.
- The section opens by itself when it has an error.

## Open questions

None.
