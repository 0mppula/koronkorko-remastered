# 09 Energy Needs Calculator

- Branch: `feature/energy-needs-calculator` (from an up-to-date `epic/super-app`, PR into it) ·
  Size: M
- Depends on: [platform/07](../platform/07-account-and-consent.md) · Can run alongside: aviation
  (not with 19, which also adds a unit), 06, 07, 08, 11
- Status: not started

Follow "Adding a fitness calculator" in `AGENTS.md` and the [shared design](../platform/00-epic.md).
`<x>` is `energy-needs`, `<id>` is `energyNeeds`.

## Goal

An adult gets an estimate of the energy their body uses at rest and on a normal day.

## Decisions

- **Formula of Mifflin and St Jeor (1990)** for the energy at rest.
- **Activity as three ranges of FAO, WHO and UNU (2001)**, and the result for the day as a range
  too. Many websites use five exact factors whose origin is unclear; a range is more honest.
- **Adults only, 18 to 100.** The study covered ages 19 to 78; above that a sentence says so.
- **The formula has a version for women and one for men.** The form asks which one to use, not who
  the person is, and explains why.
- **No body mass index, no target weight, no advice to eat less.** The result says what a body
  probably uses, nothing more.
- **Saving needs consent of the kind `body`** (default D9). Calculating doesn't.

## Scope

A calculator with saving, opening and sharing, and a height unit.

## Out of scope

- Losing or gaining weight, protein and fat, children, pregnancy, athletes' formulas, body fat.

## Unit

New quantity `height`: `cm` (base), `ftIn` (feet and inches, 1 in = 2.54 cm exactly).

- Follow step 2 of "Adding an aviation calculator" in `AGENTS.md`.
- `ftIn` counts inches inside (factor 2.54); `formatBaseValue` writes `5 ft 11 in`, with inches
  rounded to whole numbers, and 11.6 in becomes the next foot, never `5 ft 12 in`.
- `components/Form/HeightInput.tsx`: one box for cm, two boxes for feet and inches, modelled on
  `HoursMinutesInput`. An empty box together with a filled one counts as 0; two empty boxes are
  empty.

## Inputs and results

| Field           | Base unit | Limits                        |
| --------------- | --------- | ----------------------------- |
| `formula`       | –         | `female`, `male`; no default  |
| `age`           | years     | whole, 18 to 100              |
| `height`        | cm        | 100 to 250                    |
| `weight`        | kg        | 25 to 300                     |
| `activityLevel` | –         | `light`, `active`, `vigorous` |

- At rest: `10 × weight + 6.25 × height − 5 × age + 5` (male) or `− 161` (female), kcal a day.
- Day: at rest × 1.40 to 1.69 (`light`), 1.70 to 1.99 (`active`), 2.00 to 2.40 (`vigorous`).
- Within these limits the smallest result at rest is 214 kcal (female, 100 years, 100 cm, 25 kg), so
  it is never negative. Results below 800 kcal show the sentence `unusual`.
- Shown as whole kcal, the range rounded to 10.

## Texts

- `calculators.energyNeeds`: "Energy Needs Calculator" · "Estimate how much energy your body uses at
  rest and on a normal day. Additionally, logged in users can save their calculations."
- `fitness.energyNeeds`: "Formula", "For women", "For men", `formulaHint` "The study behind the
  formula measured women and men separately. Choose the one that fits your body best.", "Age",
  "Height", "Weight", "Activity", "Mostly sitting or light activity", "Active or moderately active",
  "Vigorously active", "Energy at rest", "Energy on a normal day", "{low}–{high} kcal", `unusual`
  "This is far from what the formula was made for.", `overStudyAge` "The formula was tested with
  people aged 19 to 78."
- `infoFitness.energyNeeds`: the formula with the first example, examples for the three levels
  (office work without sport; standing or walking work, or an hour of exercise a day; hard physical
  work or several hours of sport), "Two people with the same values can differ by several hundred
  kcal.", "During pregnancy, illness or an eating disorder, ask a professional instead of a
  calculator."
- Terms: fi "lepoenergiankulutus", "päivittäinen energiankulutus"; sv "viloenergiförbrukning",
  "dagligt energibehov".

## Sources, opened on 2026-12-28

- Mifflin et al., "A new predictive equation for resting energy expenditure in healthy individuals",
  Am J Clin Nutr 1990;51(2):241–7, abstract on PubMed (PMID 2305711): both formulas, 498 people aged
  19 to 78.
- FAO/WHO/UNU, "Human energy requirements", 2001, chapter 5, Table 5.3: 1.40–1.69, 1.70–1.99,
  2.00–2.40.
- The three examples of daily life above are ours, not from the report; compare them with Table 5.1
  before writing the Info page.

## Files to create or change

The list "A new calculator after platform/06"; `lib/units.ts` with test, `prisma/schema.prisma`
(`unitPreferences.height`), `schemas/preferences.ts`, `messages/<locale>/units.json`;
`components/Form/HeightInput.tsx`; `consent: 'body'` in the registry; the privacy page.

## Test cases

By hand from the formulas:

| Formula | Weight  | Height   | Age | At rest   | light               | active               | vigorous        |
| ------- | ------- | -------- | --- | --------- | ------------------- | -------------------- | --------------- |
| male    | 80 kg   | 180 cm   | 30  | 1,780     | 2,492–3,008.2       | 3,026–3,542.2        | 3,560–4,272     |
| female  | 60 kg   | 165 cm   | 30  | 1,320.25  | 1,848.35–2,231.2225 | 2,244.425–2,627.2975 | 2,640.5–3,168.6 |
| male    | 70.5 kg | 172.5 cm | 45  | 1,563.125 | –                   | –                    | –               |
| female  | 50 kg   | 150 cm   | 78  | 886.5     | –                   | –                    | –               |

- 5 ft 11 in = 180.34 cm. 71.6 in is shown as `6 ft 0 in`.
- The smallest and the largest allowed values: no negative number.
- Age 17 and 101, no formula chosen: errors.
- Saving without consent: 403; calculating: always.

## Acceptance criteria

- The first two rows on the page, in kg and cm and in lb and ft.
- Users with older preferences get "cm" and no error.
- Nowhere the words "should", "ideal" or "overweight".

## Open questions

None.
