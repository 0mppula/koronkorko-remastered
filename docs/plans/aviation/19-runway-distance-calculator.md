# 19 Runway Distance Calculator

- Branch: `feature/runway-distance-calculator` (from an up-to-date `epic/super-app`, PR into it) ·
  Size: M
- Depends on: [platform/06](../platform/06-split-by-area.md), and after finance · Can run alongside:
  14, 18, 21, fitness. Not alongside a plan that adds a unit.
- Status: not started

Follow "Adding an aviation calculator" in `AGENTS.md` and the
[shared design](../platform/00-epic.md). `<x>` is `runway-distance`, `<id>` is `runwayDistance`.

## Goal

The user types the takeoff or landing distance from the handbook and sees how much longer it becomes
on grass, on a wet runway or on a slope, and with a safety margin.

## Decisions

- **The handbook comes first.** The user types a distance that already includes weight, elevation,
  temperature and wind. The calculator adds what many handbooks leave out.
- **The factors are the published ones** of the UK Civil Aviation Authority, Safety Sense Leaflet
  09, August 2024. The page names the source and that other countries may use others.
- **No comparison with the runway's length and no verdict** (default D1). The leaflet recommends not
  to operate when the factored distance is longer than the available one; the Info page repeats
  that.
- **Every factor is shown as its own row**, so that a factor the handbook already includes isn't
  used twice. A choice switches each one off by selecting the neutral value.
- **The safety factor is on by default**, with a choice "Without the safety factor".
- **No bonus.** A downhill takeoff or uphill landing isn't made shorter; the leaflet gives no value
  for it.

## Scope

A calculator with saving, opening and sharing; a unit preference for runway lengths.

## Out of scope

- Weight, elevation, temperature and tailwind factors. The leaflet gives rough ones for aircraft
  with little data, but people would use them on top of a handbook that already has them.
- Accelerate-stop distance, crosswind, brakes, runway data.

## Unit

New quantity `runwayLength`: m (base), ft (0.3048 m exactly); whole numbers. Follow step 2 of
"Adding an aviation calculator". `altitude` isn't reused: a user may want altitudes in feet and
runways in metres, which is normal in Europe. Default: m.

## Inputs and factors

| Field              | Values                                    | Takeoff    | Landing    |
| ------------------ | ----------------------------------------- | ---------- | ---------- |
| `phase`            | `takeoff`, `landing`                      | –          | –          |
| `handbookDistance` | above 0, up to 5,000 m                    | –          | –          |
| `surface`          | `pavedDry`                                | 1          | 1          |
|                    | `pavedWet`                                | 1          | 1.15       |
|                    | `grassDry` (up to 20 cm)                  | 1.2        | 1.15       |
|                    | `grassWet` (up to 20 cm)                  | 1.3        | 1.35       |
|                    | `soft` (soft ground or snow)              | 1.25       | 1.25       |
| `slopeDirection`   | `none`, `uphill`, `downhill`              | uphill     | downhill   |
| `slope`            | above 0, up to 10%; only with a direction | 1.1 per 2% | 1.1 per 2% |
| `safetyFactor`     | `yes`, `no`                               | 1.33       | 1.43       |

Result: handbook distance × surface × slope × safety factor, with the distance before the safety
factor as a row of its own.

- Slope: `1.1 ** (slope / 2)`. The leaflet gives 1.1 for every 2% and says that factors are
  multiplied, so 4% is 1.21. Values between the steps are our reading, and the Info page says so.
- A slope in the direction without a factor: factor 1 and the line "The leaflet gives no factor for
  this direction."

## Texts

- `calculators.runwayDistance`: "Runway Distance Calculator" · "Calculate how grass, a wet runway, a
  slope and a safety factor lengthen the takeoff or landing distance. Additionally, logged in users
  can save their calculations."
- `aviation.runwayDistance`: "Distance from the handbook", "Runway surface", the five surfaces,
  "Slope", "Safety factor (recommended)", "Distance for these conditions", "Distance with the safety
  factor", `useOnce` "If your handbook already includes one of these, don't add it here."
- `infoAviation.runwayDistance`: the table, how factors are combined, both examples below, what a
  handbook distance usually assumes, the leaflet's recommendation in our own words, and "Long or
  very wet grass, mud, slush, worn tyres and brakes can need much more."
- `ReportSource`: UK CAA, Safety Sense Leaflet 09 "Weight, Balance and Performance".
- Terms: fi "kiitotien pituus", "lentoonlähtömatka", "laskumatka"; sv "banlängd", "startsträcka",
  "landningssträcka".

## Files to create or change

The list "A new calculator after platform/06"; `lib/units.ts` with test, `prisma/schema.prisma`
(`unitPreferences.runwayLength`), `schemas/preferences.ts`, `messages/<locale>/units.json`.

## Test cases

By hand from the table of the leaflet (p. 13 and 15, opened 2026-12-28):

| Case                                   | Before the safety factor | Result     |
| -------------------------------------- | ------------------------ | ---------- |
| takeoff, 500 m, dry paved              | 500                      | 665        |
| takeoff, 500 m, dry grass, 2% uphill   | 660                      | 877.8      |
| landing, 400 m, wet paved              | 460                      | 657.8      |
| landing, 400 m, wet grass              | 540                      | 772.2      |
| landing, 400 m, wet grass, 1% downhill | 566.356                  | 809.890193 |
| takeoff, 500 m, 2% downhill            | 500, with the line       | 665        |

- 3% uphill: factor 1.153690. 4%: exactly 1.21.
- The same in feet: 1,640.42 ft gives 2,181.76 ft.
- Slope without a value, 0 and 11%: errors. Distance 0 and 5,001 m: errors in the user's unit.

## Acceptance criteria

- The table on the page, in m and ft.
- The unit setting appears in the Preferences window; users with older preferences get "m" and no
  error.
- The notice is above the form and in the report. No "OK", no colours that judge.

## Manual steps for the owner

Read the leaflet's table once and compare it with the one above.

## Open questions

None.
