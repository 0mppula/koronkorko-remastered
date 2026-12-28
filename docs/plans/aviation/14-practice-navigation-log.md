# 14 Practice Navigation Log

- Branch: `feature/practice-navigation-log` (from an up-to-date `epic/super-app`, PR into it) ·
  Size: L
- Depends on: [platform/12](../platform/12-profiles.md) · Can run alongside: 19, 21, fitness
- Status: not started

A calculator in the sense of the [shared design](../platform/00-epic.md). Rows work like the
stations of [13](13-weight-and-balance-calculator.md); the maths is that of
[03](03-wind-triangle-calculator.md), [05](05-fuel-planning-calculator.md),
[07](07-time-speed-distance-calculator.md) and [08](08-heading-calculator.md). `<x>` is
`practice-navigation-log`, `<id>` is `practiceNavigationLog`.

## Goal

A student pilot fills in a navigation log with several legs, and sees for every number how it is
calculated, so that they can do it by hand in the exam.

## Decisions

- **It is practice, not a planner** (default D1). The name says so, and the notice stands above the
  form, in the report and on paper. There are no maps, airfields or waypoint data.
- **The working is the point.** Every leg can show its calculation with the user's own numbers. Free
  planners give only results.
- **One set of aircraft values per flight, one wind per leg.** A new leg copies wind and variation
  from the one before, because they often stay the same.
- **1 to 20 legs.**
- **The same functions as the single calculators.** The log calls `calculateWindTriangle`,
  `calculateHeading` and `calculateFuelPlanning`. The results can't differ.
- **Magnetic heading, no compass heading.** Deviation depends on the aircraft and heading; the
  heading calculator covers it.
- **Climb and descent come later** ([22](22-climb-and-descent-legs.md)). Until then a line says that
  they aren't included.

## Scope

The calculator with a table, the working per leg, "Fill from aircraft", saving, opening, sharing,
report rows.

## Out of scope

- Maps, routes from names, winds aloft from the internet, altitudes, alternates, printing in the
  form of an authority.

## Inputs and results

| Field                                    | Base unit | Limits                    |
| ---------------------------------------- | --------- | ------------------------- |
| `trueAirspeed`                           | kt        | above 0, up to 600        |
| `fuelBurnRate`, `fuelType`               | L/h       | as fuel planning          |
| `taxiFuel` (optional)                    | L         | as fuel planning          |
| `reserveTime`                            | min       | 0 to 180                  |
| `legs[].name` (optional)                 | –         | up to 30 characters       |
| `legs[].trueCourse`                      | °         | 0 to 360                  |
| `legs[].distance`                        | NM        | above 0, up to 1,000      |
| `legs[].windDirection`, `windSpeed`      | °, kt     | as the wind triangle      |
| `legs[].variation`, `variationDirection` | °, E/W    | as the heading calculator |

Per leg: wind correction angle, true heading, magnetic heading, groundspeed, time, fuel, and time
and fuel from the start. In total: distance, time, trip fuel, reserve, taxi, all fuel in volume and
weight.

- Total time at most 24 hours → error on `legs`: "The flight is longer than 24 hours."
- The checks "the wind is too strong for this airspeed" of the wind triangle must be run per leg.
  Move them out of `createWindTriangleFormDataSchema` into a function `getWindTriangleIssue(values)`
  in `schemas/aviation.ts` that returns the message key or `null`, and use it in both schemas. The
  wind triangle's tests must pass unchanged.
- Errors of a leg sit on the leg's field: `legs.2.windSpeed`.
- An empty number is an error, never 0 (as with the stations).

`calculatePracticeNavigationLog` returns `legResults` and the totals in base units, nothing rounded.
The totals are sums of unrounded values, so the shown rows may differ from the sum by one in the
last digit. A line below the table says so.

## The working

`Report.tsx` shows a "Show the working" button per leg. `lib/reportRows/aviation.ts` has
`getNavigationLogWorking(leg, context)` that returns lines, for example for the first leg below:

1. Wind angle: 300° − 045° = 105° from the left
2. Wind correction: arcsin(15 × sin 105° ÷ 100) = 8° left
3. True heading: 045° − 8° = 037°
4. Magnetic heading: 037° − 8° E = 029°
5. Groundspeed: 100 × cos 8° − 15 × cos 105° = 102.83 kt
6. Time: 42 ÷ 102.83 × 60 = 24.5 min
7. Fuel: 30 ÷ 60 × 24.5 = 12.25 L

It uses rounded numbers for reading and full numbers for the result; one sentence says so.

## UI

- Each leg is a `Card` in the form, as the stations are, with "Copy leg", "Remove", and buttons to
  move it up or down. Focus moves to the new leg's first field.
- Report: a table with one row per leg, first column fixed when scrolling; below it the totals; then
  the working.
- "Fill from aircraft" fills airspeed, fuel burn, fuel type and taxi fuel (`fillMaps.ts`).
- Share links allow 20 rows, which is the limit here too.

## Texts

- `calculators.practiceNavigationLog`: "Practice Navigation Log" · "Practise a navigation log leg by
  leg: heading, groundspeed, time and fuel, with every step shown. Additionally, logged in users can
  save their calculations."
- `aviation.practiceNavigationLog`: "Leg {number}", "Add leg", "Copy leg", "Move up", "Move down",
  "Show the working", "Hide the working", "Time so far", "Fuel so far", "Trip fuel", "Total fuel",
  the working lines as whole messages with arguments, `climbNote` "Climb and descent are not
  included.", `roundingNote`, `legTotalNote`.
- `infoAviation.practiceNavigationLog`: what each column means, the example, how to do it by hand,
  sources as in 03, 05, 07 and 08.
- Terms: sv "driftfärdplan" (used by Transportstyrelsen in its flight planning syllabus); fi
  "reittisuunnitelma" for the log and "matkaosuus" for a leg, unless the glossary of
  [i18n/12](../i18n/12-translation-checks.md) has an official word.

## Files to create or change

The list "A new calculator after platform/06" in the shared design; also `lib/profiles/fillMaps.ts`,
the shared wind check, and the group for the area page.

## Test cases

Computed in Python by adding the wind and air vectors and searching the heading that gives the
course, not with the wind triangle formula. TAS 100 kt, 30 L/h:

| Leg                                       | WCA     | True     | Magnetic | GS       | Time    | Fuel    |
| ----------------------------------------- | ------- | -------- | -------- | -------- | ------- | ------- |
| 045°, 42 NM, wind 300°/15, variation 8° E | −8.3308 | 36.6692  | 28.6692  | 102.8271 | 24.5072 | 12.2536 |
| 130°, 30 NM, wind 300°/15, variation 8° E | 1.4926  | 131.4926 | 123.4926 | 114.7382 | 15.6879 | 7.8439  |
| 275°, 55 NM, wind 310°/20, variation 9° E | 6.5872  | 281.5872 | 272.5872 | 82.9568  | 39.7797 | 19.8899 |

Total: 127 NM, 79.9748 min, 39.9874 L. With 30 min reserve (15 L) and 4 L taxi: 58.9874 L.

- The inputs of a question in the Finnish PPL question bank (course 125°, wind 010°/25 kt, TAS 95
  kt, variation 5° E): magnetic heading 106.2019°, groundspeed 102.8239 kt.
- One leg gives the same as the four single calculators.
- Wind 120 kt across TAS 100: error on that leg only. 21 legs: error. A leg without a distance:
  "required", not 0.
- Moving and deleting legs keeps the exact values after a change of units.

## Acceptance criteria

- The table above in kt and NM, and the same flight entered in km/h and km.
- The working of every leg ends with the numbers of the table.
- 20 legs: typing stays smooth, the share link works.
- At 320 px the table scrolls sideways and the leg's name stays visible.
- The notice is above the form, in the report and on paper. Nothing says "safe" or "enough".

## Open questions

None.
