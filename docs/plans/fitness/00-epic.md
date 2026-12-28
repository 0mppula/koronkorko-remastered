# Epic: Fitness Calculators

Plans: `docs/plans/fitness/` · First wave (01–05): branch `epic/fitness-calculators`, merged into
`master`. Second wave (06–11): see below.

## Goal

Add a third calculator category, **Fitness**, with four calculators: one-rep max, heart rate
zones, calories burned and running pace. They work like the finance and aviation calculators:
anyone can use them, signed-in users can save, rename, update, import and delete calculations, and
free-plan users are limited to `FREE_PLAN_CALCULATION_LIMIT` saves per calculator.

## Second wave: from calculators to training

[Roadmap](../00-roadmap.md) · [Shared design](../platform/00-epic.md)

**Goal:** someone who trains can log lifts and runs, see their progress, predict a race and load the
bar, and enters their own body values only once.

- **New UI is allowed now.** The consistency rule below was written for the first four calculators.
  The log and the charts have no older example to copy; they still use the existing components.
- **Health-related data needs consent** before it is saved
  ([platform/07](../platform/07-account-and-consent.md)): the log, the body profile, heart rate
  zones, calories burned and energy needs. Calculating without saving never does.
- **Not a coach.** No weight-loss targets, no body mass index, no "ideal" values, no exercise library,
  no social feed and no sync with watches. Other apps do those well.

- [ ] **[06 Race predictor](06-race-predictor.md)** (M)
- [ ] **[07 Training log](07-training-log.md)** (L)
- [ ] **[08 Progress charts](08-progress-charts.md)** (M)
- [ ] **[09 Energy needs calculator](09-energy-needs-calculator.md)** (M)
- [ ] **[10 Body profile](10-body-profile.md)** (M)
- [ ] **[11 Plate loading calculator](11-plate-loading-calculator.md)** (M)

After 11: one round of fixes only. The rest of this file describes the first wave.

## Consistency rule

The UI must stay consistent with the existing calculators. Each fitness calculator is built only
from existing form and report components and patterns (listed below). A feature without an existing
precedent is trimmed or reshaped, not built as new UI. New lib helpers (e.g. a formatter) are fine
when they have unit tests.

## Decisions

1. **Category.** `calculatorCategories` gets `{ value: 'fitness', label: 'Fitness' }` after
   aviation. The landing page section, the category filter and search follow automatically
   (01-category).
2. **Full stack.** Like every calculator: Prisma model, API routes, `useCalculator`, free-plan
   limits on the client and in every `POST`, unit tests.
3. **Units.** Body weight and lifted weight reuse the existing **weight** quantity (kg, lb; base
   kg). Calculators with unit fields follow the unit steps of "Adding an aviation calculator" in
   `AGENTS.md` (base units in storage, API and math; module-level `unitFields`; `formatBaseValue`
   in reports). Running distance and pace have their own preferences, `runningDistance` (km, mi)
   and `pace` (min/km, min/mi) (05).
4. **Disclaimer.** `calculatorDisclaimers.fitness` ("For informational and educational purposes
   only. Not medical advice.") ends every fitness report
   (`<CalculatorDisclaimer category="fitness" />`) and every `Info.tsx`.
5. **Sources.** Formula statements that are part of the decisions are written down; their original
   sources, constants, MET values and worked examples stay **to verify** until opened and checked
   (AGENTS.md "Pitfalls": only cite a source as confirming a value if it was opened).

## Inventory (verified against the code)

Form:

- `components/Form/NumberInputWithIcon.tsx`: `iconType` `'currency' | 'percentage' | 'unit'`,
  `unitSymbol`, `min0`, `fractionDigits`. `iconType="unit"` renders `type="text"` with a decimal
  keypad and shows at least 2 decimals. A fixed symbol is used in fuel planning
  (``unitSymbol={`${fuelSymbol}/h`}``).
- Whole numbers: `eventTries` in `event-probability-calculator/Calculator.tsx` is a shadcn `Input`
  (`type="number"`, `step="1"`, `min={0}`), validated by `positiveIntegerFieldSchema`.
- `Select` with an option list in `constants/data.ts`: `fuelTypes` (fuel planning, weight and
  balance) and `windTypes` (glide distance).
- `RadioGroup` (`components/ui/radio-group.tsx`): "Solve for" in time-speed-distance
  (`timeSpeedDistanceSolveForOptions`) and descent planning (`descentSolveForOptions`,
  `descentInputOptions`).
- `components/Form/HoursMinutesInput.tsx`: two unit boxes (`h`, `min`), value in total minutes; the
  minutes box accepts decimals and is shown with up to 2 decimals after a split.
- Optional fields: label "… (optional)", empty placeholder, `.nullish()` with `null` defaults
  (crosswind gust, fuel planning taxi/extra, glide, turn performance stall speed, weight and
  balance maximum takeoff weight).
- `components/Form/FormGroup.tsx`: two fields per row from `xs:`.

Report:

- `ReportSection`, `ReportGroup` (`header`, `value: string`, `fullWidth`), `ReportDivider`,
  `ReportSource`, `CalculatorDisclaimer`.
- shadcn `Table` (`components/ui/table.tsx`) in `weight-and-balance-calculator/Report.tsx`
  (Station | Weight | Arm | Moment) and the compound interest `BreakdownTable.tsx`.
- `lib/utils.ts`: `formatHoursMinutes(minutes)` (`"1 h 30 min"`), `formatMinutesSeconds(seconds)`
  (`"5 min 30 s"`), `formatMinutes`, `formatNumber` (browser locale).
- `lib/units.ts`: `formatBaseValue` (fixed `en-US`).
- "Not calculated (…)"-style values: heading `Report.tsx` (`'Not calculated (no deviation
correction)'`), true airspeed `Report.tsx` (`'Above … (not calculated)'`).

Units: `weight` kg/lb (2 decimals). `distance` is NM/km/SM with NM as base and default, which
doesn't suit running.

New category touches: `calculatorCategories` and `CalculatorCategory` (`constants/calculators.ts`),
`calculatorDisclaimers` (`constants/data.ts`, a missing category is a type error), `categoryIcons`
in `app/page.tsx` (`Record<CalculatorCategory, LucideIcon>`), `lib/filterCalculators.test.ts`,
`README.md`, the descriptions in `app/layout.tsx` and `app/manifest.ts`, and `AGENTS.md`.

### Differences from the original inventory

- `windTypes` is a `Select`, not a radio group. The radio groups are the "Solve for" groups above.
- `formatMinutesSeconds` returns `"5 min 30 s"` (whole seconds), not `"5:30"`. A `"5:30 /km"` pace
  needs a new formatter with tests (05).
- `positiveIntegerFieldSchema` is private to `schemas/index.ts`, has no maximum and its `.int()`
  has no custom message (zod's default). Whole-number fitness fields chain their own
  `.int({ message })`, min and max instead of changing the shared helper (which would change event
  probability's messages).
- `lib/filterCalculators.test.ts` ("works with the real calculator list") requires at least one
  calculator per category, so the category can't be merged without a calculator (see Branching).
- `README.md` also says "12 aviation calculators", "(All, Finance or Aviation)" and that unit
  preferences are "for the aviation calculators"; all change in 01.
- The unit-field rules are only documented for aviation in `AGENTS.md`; 01 adds a short fitness
  note pointing to them.

## Feature order and status

Each feature has its own plan file. Update this checklist in the feature's PR.

- [x] **01 Category** – `01-category.md` – built with 02 on `feature/one-rep-max-calculator`
- [x] **02 One-Rep Max Calculator** – `02-one-rep-max.md` – `feature/one-rep-max-calculator`
- [x] **03 Heart Rate Zones Calculator** – `03-heart-rate-zones.md` –
      `feature/heart-rate-zones-calculator`
- [x] **04 Calories Burned Calculator** – `04-calories-burned.md` –
      `feature/calories-burned-calculator`
- [x] **05 Running Pace Calculator** – `05-running-pace.md` – `feature/running-pace-calculator`
      (last; adds the `runningDistance` and `pace` unit preferences)

01 and 02 are one branch (01 as the first commit), because the filter test fails for an empty
category. 03 and 04 depend only on 01. 05 is last because it may extend `lib/units.ts`, Prisma
`unitPreferences` and the units modal.

## Branching

- `epic/fitness-calculators` is created from an up-to-date `master`.
- Feature branches are created from an up-to-date epic branch and their PRs target the epic. CI
  (`.github/workflows/ci.yml`) runs on every PR: `npx prisma generate`, lint, typecheck, format
  check, tests.
- Keep the epic up to date with `master` when `master` changes (ask before merging or rebasing).
- When all features are done, one final PR from `epic/fitness-calculators` into `master`.

## Definition of done

- [ ] 01–05 are merged into `epic/fitness-calculators`.
- [ ] `npm run lint`, `npm run typecheck`, `npm run format:check` and `npm test` pass on the epic.
- [ ] The epic's Vercel preview has been tested manually:
    - [ ] Landing page shows Finance, Aviation and Fitness sections; search and the category filter
          work across all three.
    - [ ] Each fitness calculator calculates correctly in kg and lb, km and mi, and min/km and
          min/mi.
    - [ ] Signed in: save, rename, update, import, delete and the free-plan limit work.
    - [ ] The fitness disclaimer appears under every fitness report and in every fitness
          `Info.tsx`.
    - [ ] Finance and aviation calculators behave exactly as before.
- [x] The epic is merged into `master`.

## Decided questions

1. **Fitness disclaimer text:** "For informational and educational purposes only. Not medical
   advice." (same form as the finance text).
2. **Category icon:** `Dumbbell` (lucide).
3. **Number formatting** of non-unit values (bpm, kcal, reps, percentages): fixed `en-US` like the
   aviation values, not `formatNumber`.
4. **Units modal:** unchanged (all unit preferences in one modal; no new UI).
