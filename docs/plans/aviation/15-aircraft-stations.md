# 15 Aircraft Stations

- Branch: `feature/aircraft-stations` (from an up-to-date `epic/super-app`, PR into it) · Size: M
- Depends on: [platform/12](../platform/12-profiles.md) · Can run alongside: 14, 19, 21, fitness
- Status: not started

Extends the aircraft profile and [13](13-weight-and-balance-calculator.md) by the rules of the
[shared design](../platform/00-epic.md).

## Goal

The user enters the arms of an aircraft once. In the weight and balance calculator, only the weights
of the day are left to type.

## Decisions

- **Stations are part of the aircraft**, with a name, a type and an arm. Only the empty aircraft has
  a weight too, because the others change with every flight.
- **Filling replaces all rows.** Mixing old and new rows by name would be guessing.
- **Weights that aren't known are left empty.** An empty weight is an error at "Calculate", so
  nobody gets a result with a forgotten passenger. The user types 0 for an empty seat.
- **"Save stations to an aircraft"** works the other way, because many users have their stations in
  a saved calculation already.

## Scope

Three new optional profile fields, filling, and saving from the calculator.

## Out of scope

- The envelope (16), ready-made aircraft, several loadings per aircraft.

## Data

Added to `createAircraftDataSchema`, all optional, so that older aircraft stay valid:

| Field              | Content                                                                           |
| ------------------ | --------------------------------------------------------------------------------- |
| `stations`         | 1 to 20 rows `{ name, type: 'weight' or 'fuel', arm, weight }`; `weight` optional |
| `maxTakeoffWeight` | kg, above 0, up to 10,000                                                         |
| `fuelType`         | exists already                                                                    |

- The limits are the ones of weight and balance (`WEIGHT_AND_BALANCE_LIMITS`). Reuse the station
  name schema.
- `weight` is only allowed for `type: 'weight'`.
- Rows have a `rowId` in the form that is never stored.

## Filling weight and balance

`getFillValues('weightAndBalance', data)` returns `stations` (with `weight` or `null`,
`fuel: null`), `maxTakeoffWeight` and `fuelType`.

- The window lists the stations and asks: "This replaces the {count, plural, one {# station} other
  {# stations}} in the form."
- `fillInputs` (platform/08) must give new rows their `rowId`: `withRowIds` with the calculator's
  unit fields.
- After filling, the focus is on the first empty weight.

## Saving from the calculator

Menu item "Save stations to an aircraft": choose an aircraft or "New aircraft". Names, types, arms,
maximum takeoff weight and fuel type are saved; of the weights only the first row's, after a
question: "Keep the weight of {name}? It is usually the empty aircraft." If the aircraft has
stations, the window says that they are replaced.

- Signed out: the sign-in window. At the limit with "New aircraft": the limit window.

## UI

`/profiles`: a closed section "Weight and balance" in the aircraft form, with the station rows
of 13. Move the row component out of the calculator to `components/Form/StationRows.tsx` with an
option that hides fuel and allows empty weights. The calculator must look and work as before.

## Texts

In `profiles`: "Stations", "Arm", "Weight (only if it never changes)", "Maximum takeoff weight",
`replaceStations`, `saveStations` "Save stations to an aircraft", `keepWeight`, `handbookArms` "Take
the arms from the weight and balance sheet of your own aircraft. They differ between aircraft of the
same type."

## Files to create or change

`schemas/aviation.ts`, `types/profiles.ts`, `lib/profiles/fillMaps.ts` with tests;
`components/Form/StationRows.tsx`, the calculator's `Calculator.tsx`;
`components/Form/actions/SaveStations.tsx`; the profile form; messages in every language;
`AGENTS.md`; the epic.

## Test cases

- The loading of 13 (PHAK Fig. 10-5: arms 78.3, 85, 121, 75, 150 in) stored as an aircraft with an
  empty weight of 2,100 lb, filled in, weights typed: 3,320 lb, CG 84.77 in.
- An aircraft without stations isn't offered in weight and balance.
- An aircraft saved before this plan opens and can be saved again.
- A fuel station with a `weight`: rejected. 21 stations: rejected.
- Filling, then changing kg to lb and in to mm: exact arms are kept.

## Acceptance criteria

- Fill, leave one weight empty, calculate: an error on that field and no result.
- Fill, then delete a middle row and change units: the other rows are right.
- Save from the calculator, open `/profiles`: the same arms.
- The calculator without an aircraft works as before.

## Open questions

None.
