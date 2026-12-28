# 21 Climb Gradient Calculator

- Branch: `feature/climb-gradient-calculator` (from an up-to-date `epic/super-app`, PR into it) ·
  Size: M
- Depends on: [platform/06](../platform/06-split-by-area.md), and after finance · Can run alongside:
  14 to 20, fitness
- Status: not started

Follow "Adding an aviation calculator" in `AGENTS.md` and the
[shared design](../platform/00-epic.md). Mirror [12](12-descent-planning-calculator.md), which has
the same maths the other way round. `<x>` is `climb-gradient`, `<id>` is `climbGradient`.

## Goal

How steep a climb is, and which rate of climb a required gradient needs at a certain groundspeed.

## Decisions

- **Three ways in:** height and distance, a required gradient, or a rate of climb. Each gives the
  two others.
- **The gradient is shown in ft/NM, percent and degrees**, because charts and handbooks use all
  three.
- **Groundspeed, not airspeed.** The Info page explains that a headwind makes the climb steeper over
  the ground.
- **ft/NM is fixed**, as on charts, also for users of metres and kilometres.
- **No obstacle check.** The result is a number, not a clearance.

## Scope

A calculator with saving, opening and sharing.

## Out of scope

- Obstacles, turning climbs, engine failure, performance tables, climb distance in wind layers.

## Inputs and results

| Field             | Shown when `solveFrom` is | Limits                                       |
| ----------------- | ------------------------- | -------------------------------------------- |
| `solveFrom`       | always                    | `heightAndDistance`, `gradient`, `climbRate` |
| `groundspeed`     | always                    | 20 to 1,000 kt                               |
| `height`          | `heightAndDistance`       | above 0, up to 60,000 ft                     |
| `distance`        | `heightAndDistance`       | above 0, up to 500 NM                        |
| `gradientFtPerNm` | `gradient`                | above 0, up to 3,000                         |
| `climbRate`       | `climbRate`               | above 0, up to 6,000 ft/min                  |

- `gradient = height / distance`; `climbRate = gradient × groundspeed / 60`
- Percent: `gradient / NAUTICAL_MILE_IN_FEET × 100`; angle: `atan(gradient / NAUTICAL_MILE_IN_FEET)`
- Results must stay within 6,000 ft/min and 3,000 ft/NM; errors on `groundspeed` and `solveFrom` as
  in 12.
- With height and distance also the time: `distance / groundspeed × 60`.

## Texts

- `calculators.climbGradient`: "Climb Gradient Calculator" · "Calculate the climb gradient and the
  rate of climb needed for a height, a distance or a required gradient. Additionally, logged in
  users can save their calculations."
- `aviation.climbGradient`: "Calculate from", "Height and distance", "Required gradient", "Rate of
  climb", "Height to climb", "Distance", "Groundspeed", "Climb gradient", "Angle of climb", "Rate of
  climb needed", "Time to climb".
- `infoAviation.climbGradient`: the formula with the leaflet's example; "A headwind lowers the
  groundspeed, so the same rate of climb gives a steeper path over the ground. With a tailwind the
  path is flatter."; links to the descent planning and wind triangle calculators.
- Source: UK CAA, Safety Sense Leaflet 09, August 2024, p. 19 (opened 2026-12-28).
- Terms: fi "nousugradientti", "nousunopeus"; sv "stiggradient", "stighastighet".

## Files to create or change

The list "A new calculator after platform/06". Share `NAUTICAL_MILE_IN_FEET` with 12.

## Test cases

| Input                       | ft/NM      | Percent  | Angle    | ft/min     |
| --------------------------- | ---------- | -------- | -------- | ---------- |
| 500 ft in 2 NM at 70 kt     | 250        | 4.114471 | 2.356089 | 291.666667 |
| 1,000 ft in 3.5 NM at 90 kt | 285.714286 | 4.702252 | 2.692209 | 428.571429 |
| 700 ft/min at 80 kt         | 525        | 8.640389 | –        | 700        |

- The leaflet rounds the first case to 291 ft/min; assert 291.667 and note why.
- **Check with descent planning:** the same height, distance and groundspeed give the same angle and
  vertical speed.
- Feeding each result into the other two ways gives the same numbers.
- Groundspeed 20 and 1,000 with the largest gradient: an error instead of 50,000 ft/min.

## Acceptance criteria

- The table on the page; the first row also with metres, kilometres and m/s.
- Switching the way in hides fields and clears their errors.

## Open questions

None.
