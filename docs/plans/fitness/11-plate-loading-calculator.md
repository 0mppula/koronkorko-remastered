# 11 Plate Loading Calculator

- Branch: `feature/plate-loading-calculator` (from an up-to-date `epic/super-app`, PR into it) ·
  Size: M
- Depends on: [platform/06](../platform/06-split-by-area.md) · Can run alongside: aviation, 06 to 10
- Status: not started

Follow "Adding a fitness calculator" in `AGENTS.md` and the [shared design](../platform/00-epic.md).
Mirror [02](02-one-rep-max.md). `<x>` is `plate-loading`, `<id>` is `plateLoading`.

## Goal

Which plates go on each side of the bar for a weight, or for a percentage of the one-rep max.

## Decisions

- **Never above the target.** If the weight can't be loaded exactly, the calculator gives the
  nearest lighter one and says by how much. The next heavier one is shown as a second line.
- **As few plates as possible.** Simply taking the largest plate first can fail: with only 25 and 20
  kg plates, 40 kg per side is 20 + 20, not 25 and then nothing.
- **Kilogram and pound plates are two separate sets.** The set follows the user's weight unit;
  mixing isn't supported.
- **The user picks which plates the gym has.** Any number of each.
- **The bar's weight is typed**, with 20 kg or 45 lb filled in. The weight of the collars isn't
  added, with a hint for people who want it.

## Scope

A calculator with saving, opening and sharing, and a drawing of one side.

## Out of scope

- A limited number of plates, warm-up sets, dumbbells, machines, a timer.

## Inputs and results

| Field          | Limits                                      |
| -------------- | ------------------------------------------- |
| `mode`         | `targetWeight`, `percentage`                |
| `targetWeight` | kg, above 0, up to 1,000                    |
| `oneRepMax`    | kg, above 0, up to 1,000; with `percentage` |
| `percentage`   | 1 to 120; with `percentage`                 |
| `barWeight`    | kg, 0 to 100                                |
| `plateSet`     | `kg`, `lb`                                  |
| `plates`       | 1 to 7 of the set's values                  |

- Sets: kg 25, 20, 15, 10, 5, 2.5, 1.25; lb 45, 35, 25, 10, 5, 2.5. The kg values are the discs of
  the International Powerlifting Federation's technical rules 2026, section 2.3 (opened 2026-12-28).
  The lb values are the usual ones in US gyms; no source was opened.
- Target below the bar → `targetWeight`: "The bar alone weighs {weight}."
- When the user changes the weight unit, `plateSet` changes with it and all plates of the new set
  are selected. A saved calculation keeps its own set, and its plates are shown in that set's unit.

## Calculation

`lib/calculatorFns/fitness.ts`, `calculatePlateLoading`:

1. Convert target and bar into the set's unit and round to 1e-6, so that 102.058 kg is 225 lb again.
2. Count in steps of a quarter unit: per side `floor((target − bar) / 2 / 0.25 + 1e-6)`. At most
   2,205 lb: 4,410 steps.
3. For every step from 0, keep the shortest list of plates that reaches it (dynamic programming).
   Take the highest step that can be reached.
4. The next heavier weight: search on for at most twice the largest plate.
5. Lists are sorted from heavy to light, which is the order on the bar. With the same number of
   plates, prefer the heavier first plate.

Returns `perSide: { plate, count }[]`, `loadedWeight`, `difference`, `nextHeavier`.

## UI

- The plates are toggle buttons with their value, at least 44 px high, with `aria-pressed`.
- **Drawing:** the end of the bar with the plates of one side as rectangles, height and width by
  weight, the value on each. Plain `div`s, no picture. The text "25 + 10 + 1.25 per side" says the
  same; the drawing is `aria-hidden`. It isn't mirrored in Arabic.
- With `percentage`, the report also has a table with 50 to 95% in steps of 5: weight, loadable
  weight, plates.
- "Fill from training log" (07), if merged, offers the estimate of the last lifts for `oneRepMax`.

## Texts

- `calculators.plateLoading`: "Plate Calculator" · "Calculate which weight plates to put on each
  side of the bar. Additionally, logged in users can save their calculations."
- `fitness.plateLoading`: "Weight on the bar", "Percentage of your one-rep max", "Target weight",
  "One-rep max", "Percentage", "Weight of the bar", "Available plates", "Per side", "Weight you can
  load", `lighter` "{difference} less than your target", `nextHeavier` "Next heavier: {weight}",
  "Only the bar", `collars` "If you count the collars, add their weight to the bar."
- `infoFitness.plateLoading`: how it is calculated with the example 142.5 kg; the discs and collars
  of competitions (a bar with collars weighs 25 kg, the collars 2.5 kg each, section 2.3 and 2.4 of
  the rules); link to the one-rep max calculator.
- Terms: fi "levypaino", "tanko"; sv "viktskiva", "skivstång".

## Files to create or change

The list "A new calculator after platform/06"; `constants/data.ts` (`plateSets`).

## Test cases

Checked with a second program that tries the same rule in exact decimals:

| Target   | Bar   | Plates | Per side         | Loaded |
| -------- | ----- | ------ | ---------------- | ------ |
| 100 kg   | 20 kg | all    | 25, 15           | 100    |
| 142.5 kg | 20 kg | all    | 25, 25, 10, 1.25 | 142.5  |
| 101 kg   | 20 kg | all    | 25, 15           | 100    |
| 100 kg   | 20 kg | 25, 20 | 20, 20           | 100    |
| 80 kg    | 20 kg | 20, 15 | 15, 15           | 80     |
| 225 lb   | 45 lb | all    | 45, 45           | 225    |
| 187.5 lb | 45 lb | all    | 45, 25           | 185    |
| 20 kg    | 20 kg | all    | only the bar     | 20     |

- One-rep max 116.666667 kg: 70% is 81.67 → 80 (25, 5); 80% is 93.33 → 92.5 (25, 10, 1.25); 85% is
  99.17 → 97.5 (25, 10, 2.5, 1.25).
- 101 kg: next heavier 102.5 kg.
- For every target from 20 to 300 kg in steps of 0.5: bar + 2 × plates = loaded, loaded ≤ target,
  and the difference is below 2.5 kg.
- 15 kg with a 20 kg bar: error. No plates chosen: error.
- 1,000 kg with only 1.25 kg plates: 392 per side, no delay; the drawing shows at most 12 plates and
  "+380".

## Acceptance criteria

- The table on the page. Changing the unit shows the lb plates.
- A saved kg calculation opened by a user with lb still shows kg plates.
- One thumb is enough on a phone at 320 px.

## Open questions

None.
