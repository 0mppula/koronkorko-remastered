# 17 Takeoff and Landing Balance

- Branch: `feature/takeoff-and-landing-cg` (from an up-to-date `epic/super-app`, PR into it) · Size:
  M
- Depends on: 16 · Can run alongside: 14, 19, 21, fitness
- Status: not started

Extends [13](13-weight-and-balance-calculator.md) by the rules of the
[shared design](../platform/00-epic.md).

## Goal

The user sees weight and balance at three moments: before taxiing, at takeoff and at landing.

## Decisions

- **Fuel used is entered per fuel station**, because each tank has its own arm. Two optional fields:
  "Used for taxi" and "Used in flight".
- **Without them nothing changes.** Older saves show one result, as today.
- **The maximum takeoff weight is compared with the takeoff weight** when taxi fuel is given. The
  label says which weight is compared.
- **An optional maximum landing weight** is checked in the same way.
- **No points in between.** The balance moves in a straight line only while one tank is used. Info
  says that the point can leave the envelope in between when tanks are used one after the other.

## Scope

Fields, calculation, rows, two more points in the chart.

## Out of scope

- Dropped loads, fuel transfer between tanks, zero fuel weight limits.

## Data

- Station of type `fuel`: `taxiFuel` and `flightFuel`, L, optional, 0 or more. `maxLandingWeight`,
  kg, optional.
- Prisma: optional fields on the composite type and the form data; `npx prisma generate`.
- `taxiFuel + flightFuel` at most the station's `fuel` (with the usual tolerance) → `flightFuel`:
  "You can't use more fuel than is in this tank."
- When a row changes from fuel to weight, its two values are stored as `null`.
- The fields use the `fuel` unit with the calculation's fuel type, like `fuel` itself: add them to
  the unit fields and to the check of the maximum.

## Calculation

For each moment, `weight = Σ station weights − fuel used so far × density`, `moment` likewise with
the station's arm, `CG = moment / weight`.

`calculateWeightAndBalance` also returns `phases: { ramp, takeoff, landing } | null`, each with
`weight`, `moment`, `centerOfGravity`, `isInsideEnvelope`; `null` when no fuel use is given. If the
weight becomes 0, the CG is `null`.

## UI

- The two fields stand below the quantity in a fuel row, under "Fuel used (optional)".
- Report: a small table with the three moments as rows (weight, CG, moment, inside or outside).
  Above it the stations as today.
- Chart: three points with a letter each (R, T, L) and a legend. If two lie on each other, one label
  with both letters.

## Texts

"Fuel used (optional)", "Used for taxi", "Used in flight", "Before taxi", "Takeoff", "Landing",
"Maximum landing weight", `withinMaxLandingWeight` and `exceedsMaxLandingWeight` in the form of the
takeoff messages; `straightLineNote` for the Info page. Terms: fi "rullaus", "lentoonlähtö",
"lasku"; sv "taxning", "start", "landning".

## Files to create or change

`prisma/schema.prisma`; `schemas/aviation.ts`, `lib/calculatorFns/aviation.ts`,
`lib/reportRows/aviation.ts` with tests; the registry's mapping of rows; `StationRows.tsx`; report,
chart, Info; messages; the epic.

## Test cases

The loading of 13 (PHAK Fig. 10-5: 3,320 lb, 281,430 lb-in, 75 US gal AVGAS at 75.0 in), 1.5 US gal
for taxi and 40 in flight. By hand, 6 lb per US gal:

| Moment      | Weight | Moment (lb-in) | CG (in)   |
| ----------- | ------ | -------------- | --------- |
| Before taxi | 3,320  | 281,430        | 84.768072 |
| Takeoff     | 3,311  | 280,755        | 84.794624 |
| Landing     | 3,071  | 262,755        | 85.560078 |

- With a maximum takeoff weight of 3,315 lb: within, although the weight before taxi is above it.
- Two tanks at different arms, each used by another amount: equal to calculating the loading again
  with the smaller quantities.
- 40 + 36 of 75 US gal: error. 75 exactly: allowed; with only a fuel row left, no division by 0.
- A calculation saved by 13 or 16 gives the same report as before.

## Acceptance criteria

- The table above in lb and in, and in kg and mm.
- With the envelope of 16, all three points are in the chart.
- Emptying the fuel fields brings the old report back.

## Open questions

None.
