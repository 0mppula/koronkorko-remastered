# 16 Balance Envelope

- Branch: `feature/cg-envelope` (from an up-to-date `epic/super-app`, PR into it) · Size: M
- Depends on: 15 · Can run alongside: 14, 19, 21, fitness
- Status: not started

Extends [13](13-weight-and-balance-calculator.md) by the rules of the
[shared design](../platform/00-epic.md). It replaces the decision "No CG limit check" there: that
rejected a single pair of limits, which is wrong for most aircraft. A full polygon isn't.

## Goal

The user enters the envelope from the handbook and sees in a chart where the loading lies.

## Decisions

- **The envelope is a polygon of 3 to 12 corners**, each with a weight and an arm, in order around
  the edge.
- **The result is a fact, not permission:** "The point lies inside the envelope you entered." The
  words "safe", "legal", "go" and a green tick are not used.
- **A point on the line counts as inside**, with the tolerance of the other limits
  (`UNIT_LIMIT_TOLERANCE`).
- **Corners are typed.** The app has no aircraft data and doesn't read pictures.
- **Only weight against arm.** Some handbooks draw the moment instead. The Info page explains: arm =
  moment ÷ weight.
- **One envelope.** An aircraft with a normal and a utility category needs two profiles.

## Scope

A field in the calculator and the aircraft, the check, a chart.

## Out of scope

- Curved limits, weight limits per station, landing weight ([17](17-takeoff-and-landing-cg.md)).

## Data

`cgEnvelope: { weight, arm }[]`, optional, base units kg and mm.

- Weight and balance has its own Prisma model. Add `type CgEnvelopePoint { weight Float arm Float }`
  and `cgEnvelope CgEnvelopePoint[]` to its form data, then `npx prisma generate`. MongoDB documents
  without the list read as `[]`; treat `[]` and `null` alike as "no envelope".
- The aircraft profile gets the same optional field, and 15's filling and saving include it.

**Checks** in `lib/polygon.ts`, pure:

- Fewer than 3 or more than 12 corners: "Enter 3 to 12 corners."
- Two equal corners in a row, or an area of (almost) 0: "These corners don't form an area."
- Crossing edges: "The edges of the envelope cross. Enter the corners in order around the edge."
- Weight 0 to 10,000 kg, arm −20,000 to 20,000 mm, no empty values.

## Calculation

- `isInsidePolygon(point, corners)`: first the distance to every edge (with weight and arm divided
  by the polygon's height and width, so that both count the same); below the tolerance it is inside.
  Then count crossings of a ray.
- `calculateWeightAndBalance` also returns `isInsideEnvelope: boolean | null`.

## UI

- "Balance envelope (optional)" in the form, closed at first; rows with weight and arm, "Add
  corner". Under it a small live preview of the shape, so that a wrong order is seen at once.
- **Chart** in the report: arm across, weight up, the polygon as an area, the point as a filled
  circle with its values. Recharts `ComposedChart`, loaded on demand. Colours from the theme. The
  point has a different shape when it is outside (a cross), so that it doesn't depend on colour.
- The chart is `aria-hidden`; the sentence with the result and the numbers are in the rows.
- If the point is far outside, the axes grow to show it.
- The chart is not mirrored in Arabic.

## Texts

- "Balance envelope (optional)", "Corner {number}", "Add corner", "Loaded weight and center of
  gravity"
- `insideEnvelope`: "The point lies inside the envelope you entered."; `outsideEnvelope`: "The point
  lies outside the envelope you entered."
- `envelopeHint`: "Enter the corners from the chart in your aircraft's handbook, in order around the
  edge."
- Info: what an envelope is, how to read the corners, moment charts, why the forward limit often
  moves back with more weight.
- Terms: fi "massakeskiöalue", sv "tyngdpunktsområde", unless the glossary has an official word.

## Files to create or change

`lib/polygon.ts` with test; `prisma/schema.prisma`; `schemas/aviation.ts`, `types/`,
`lib/calculatorFns/aviation.ts`, `lib/reportRows/aviation.ts` with tests; the registry's entry; the
calculator, its report and Info; the profile form and fill map; messages; the epic and a note in 13.

## Test cases

A made-up envelope in lb and in: (2,200, 82), (2,950, 82), (3,600, 86.5), (3,600, 93), (2,200, 93).
The forward limit at a weight between 2,950 and 3,600 is `82 + 4.5 × (weight − 2,950) / 650`:

| Weight | CG     | Forward limit there | Result  |
| ------ | ------ | ------------------- | ------- |
| 3,320  | 84.768 | 84.561538           | inside  |
| 3,320  | 84.0   | 84.561538           | outside |
| 3,000  | 82.3   | 82.346154           | outside |
| 3,000  | 82.4   | 82.346154           | inside  |
| 3,500  | 92.9   | 85.807692           | inside  |
| 3,700  | 90     | above the envelope  | outside |

- Every corner and the middle of every edge: inside, in lb/in and entered in kg/mm.
- The same corners clockwise and counter-clockwise: the same results.
- Corners in the order 1, 3, 2, 4, 5: "The edges cross".
- An inward corner (L shape): a point in the notch is outside.
- A calculation saved before this plan: no envelope, the same report as before.

## Acceptance criteria

- The loading of 13 (3,320 lb, 84.77 in) with the envelope above shows the point just behind the
  forward limit.
- Change units: the chart's axes and the point change, the result doesn't.
- The chart reads well in dark mode, at 320 px and on paper.

## Open questions

None.
