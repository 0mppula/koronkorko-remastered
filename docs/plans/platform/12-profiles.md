# 12 Profiles, starting with aircraft

- Branch: `feature/profiles` (from an up-to-date `epic/super-app`, PR into it) · Size: L
- Depends on: 07, 09, 10, 11 · Can run alongside: 13 (fitness and finance parts)
- Status: not started

Point 17 of the [shared design](00-epic.md). The store and API mirror `Calculation` (05).

## Goal

A student pilot enters their aircraft once and fills it into the calculators with two clicks.

## Decisions

- **One collection for every kind of profile**, told apart by `type`. This plan builds `aircraft`;
  fitness/10 adds `body`.
- **Filling is a choice, never automatic.** The user sees which fields change.
- **Values are typical ones the user typed.** Fuel burn and speed change with power and altitude,
  and the page says so. The app ships no aircraft data.
- **All fields except the name are optional.** Only filled ones are offered.
- **Speeds are true airspeeds where the calculator needs one.** Handbooks often give indicated
  speeds; the field text says which one is meant.
- **1 aircraft free, unlimited with premium.**

## Scope

Model, API, `/profiles`, "Fill from aircraft" in four calculators.

## Out of scope

- Weight stations and maximum takeoff weight: [aviation/15](../aviation/15-aircraft-stations.md).
- Airfields, weather, a default aircraft, sharing an aircraft.

## Data model

```prisma
model Profile {
  id        String   @id @default(auto()) @map("_id") @db.ObjectId
  userId    String   @db.ObjectId
  type      String
  name      String
  data      Json
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, type])
}
```

Aircraft data, in base units. The limits are those of the calculators that use the field, so that a
valid profile always gives valid inputs:

| Field                | Base unit | Limits             | Fills                             |
| -------------------- | --------- | ------------------ | --------------------------------- |
| `cruiseTrueAirspeed` | kt        | above 0, up to 600 | `windTriangle.trueAirspeed`       |
| `fuelBurnRate`       | L/h       | as fuel planning   | `fuelPlanning.fuelBurnRate`       |
| `fuelType`           | –         | `fuelTypes`        | `fuelPlanning.fuelType`           |
| `taxiFuel`           | L         | as fuel planning   | `fuelPlanning.taxiFuel`           |
| `glideRatio`         | –         | above 0, up to 70  | `glideDistance.glideRatio`        |
| `glideTrueAirspeed`  | kt        | 20 to 400          | `glideDistance.glideTrueAirspeed` |
| `stallSpeed`         | kt        | above 0, up to 200 | `turnPerformance.stallSpeed`      |

`createAircraftDataSchema(units, t)` in `schemas/aviation.ts` reuses the limit constants of those
schemas. Fuel can be entered as weight, and that conversion needs the fuel type. So when a fuel
field is filled and the fuel unit is kg or lb, the fuel type is required.

## API

`app/api/profiles/route.ts` (`GET ?type=`, `POST`) and `app/api/profiles/[id]/route.ts` (`PUT`,
`DELETE`), through `handleRequest`.

- `lib/profiles/registry.ts`: per type `parseData`, the entitlement id and optionally `consent`. An
  unknown type gives 404.
- Every query holds `userId` and `type`. `PUT` finds the record first to know its type; `type` can't
  be changed.
- The limit goes through `fitsWithinLimit`, counted per type. At the limit: `code: 'limitReached'`.

## Filling

`lib/profiles/fillMaps.ts`: per calculator a map from profile field to form field, for example
`glideDistance: { glideRatio: 'glideRatio', glideTrueAirspeed: 'glideTrueAirspeed' }`.
`getFillValues(calculatorId, data)` returns only the filled fields.

"Fill from aircraft" is an item in the actions menu (09), shown only for calculators in the map:

- Signed out: the sign-in window. No aircraft yet: a link to `/profiles`.
- One aircraft: a window with the fields that change (old value → new value), "Fill" and "Cancel".
  Several: a list first.
- `fillInputs` (08) sets the values. The report is cleared; the user presses Calculate.
- Afterwards there is no link between the two. Changing the aircraft later changes no saved
  calculation.

## UI: `/profiles`

A `Card` per aircraft with its filled values in the user's units, "Edit" and "Delete" (asks first),
and "Add aircraft". The form is a `Dialog` with one column. Add `profiles` to `accountDestinations`
(10).

## Texts

New namespace `profiles`:

- "Profiles", "Aircraft", "Add aircraft", "Name", "Fill from aircraft", "Fill", "Choose an aircraft"
- `intro`: "Enter the values of an aircraft you train with once, and fill them into the
  calculators."
- `typicalValues`: "Use typical values from the handbook. Fuel burn and speed change with power,
  altitude and weight, so check them for each calculation."
- `trueAirspeedHint`: "True airspeed. Handbooks often give indicated airspeed."
- `stallSpeedHint`: "Wings level, as given in the handbook."
- `fuelTypeNeeded`: "Choose the fuel type first. It is needed to convert between weight and volume."
- `noAircraft`: "You haven't added an aircraft yet."
- The aviation notice stands on the page.
- `premium.limitAircraft`: "The free plan has room for one aircraft. Get premium for as many as you
  like."; `premium.features.unlimitedAircraft`.

## Files to create or change

1. `prisma/schema.prisma`, `npx prisma generate`.
2. `schemas/aviation.ts`, `types/profiles.ts`, tests.
3. `lib/profiles/` (registry, store, fill maps), tests.
4. The two routes with tests; `lib/queryFns/profiles.ts`, a query key.
5. `app/[locale]/profiles/`; `components/Form/actions/FillFromProfile.tsx`.
6. `constants/navigation.ts`, `constants/data.ts` (`plans[].features`), messages in every language.
7. `lib/account.ts` (download), `infoPrivacy`. `AGENTS.md`: how to add a type and a fill map.

## Test cases

- For every calculator in the map: a profile with all fields at their maximum, and one at the
  minimum, gives inputs that pass that calculator's schema.
- Every form field named in a map exists in the calculator's default values.
- An aircraft with only a name and a glide ratio: glide distance is offered one field, wind triangle
  none ("This aircraft has no values for this calculator.").
- 2 aircraft saved at once on the free plan: one stays.
- `PUT` with another user's id: 404. A body that contains `type: 'body'` doesn't change the type.
- 38 US gal/h entered and shown again: the same number.

## Acceptance criteria

- Add an aircraft in lb and US gal, switch to kg and L: the same physical values.
- Fill in fuel planning: only the fuel fields change; flight time and reserve stay.
- Delete the aircraft: saved calculations still open.
- The page and the window work at 320 px and with the keyboard.

## Manual steps for the owner

`npx prisma db push` for the index, when it suits you.

## Open questions

None.
