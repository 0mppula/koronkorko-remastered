# 01 Fitness Category

Epic: `epic/fitness-calculators` (see `00-epic.md`) · Branch: `feature/one-rep-max-calculator`
(from an up-to-date epic branch). This plan is the **first commit** on 02's branch ("Add fitness
category"), not its own PR: `lib/filterCalculators.test.ts` requires at least one calculator per
category, so the category is merged together with the one-rep max calculator.

The aviation category was added in `docs/plans/aviation/01-foundation.md`; this plan adds a third
category the same way, without any new UI.

## Goal

Add the **Fitness** category: its entry in `calculatorCategories`, landing page icon, disclaimer
text, tests and copy. The landing page sections, the category filter `Select` in
`app/CalculatorSearch.tsx` and `parseCategory` are generated from `calculatorCategories`, so they
need no change.

## Decisions

- **Category:** `{ value: 'fitness', label: 'Fitness' }`, appended after aviation (section order on
  the landing page and in the filter).
- **Icon:** the lucide icon decided in `00-epic.md` (recommended `Dumbbell`).
- **Disclaimer:** the text decided in `00-epic.md` (recommended "For informational and educational
  purposes only. Not medical advice.").
- **Units:** no new unit preference. Fitness calculators reuse `weight` (kg, lb); the units modal
  is unchanged.

## Scope

- Category wiring, tests and copy listed below.

## Out of scope

- Any calculator (02–05), new unit preferences, changes to the units modal or the landing page
  layout, `featuredApps`.

## Files to create or change

1. `constants/calculators.ts`: add `{ value: 'fitness', label: 'Fitness' }` to
   `calculatorCategories`; `CalculatorCategory` follows (`(typeof calculatorCategories)[number]
['value']`).
2. `constants/data.ts`: `calculatorDisclaimers.fitness` (a missing key is a type error, since the
   record is `Record<CalculatorCategory, string>`).
3. `app/page.tsx`: import the icon from `lucide-react` and add `fitness: <Icon>` to
   `categoryIcons` (also a type error if missing). The sr-only label ("Fitness calculator") comes
   from the category label.
4. `lib/filterCalculators.test.ts`: add a fitness calculator to the test `list` (e.g.
   `{ name: 'One-Rep Max Calculator', category: 'fitness', description: 'Maximum lift.' }`), a
   "returns only the fitness calculators" case, and a query that matches only within fitness. The
   existing "works with the real calculator list" loop covers fitness once 02 is in
   `calculators` (it fails before; that is why 01 and 02 share a branch).
5. `app/layout.tsx` (`description`) and `app/manifest.ts` (`description`): "finance, aviation and
   fitness calculators".
6. `README.md`:
    - Intro: the calculator counts (add "N fitness calculators (…)"; the count grows with each
      calculator PR, 1 after 02).
    - Filter sentence: "(All, Finance, Aviation or Fitness)".
    - Units sentence: unit preferences are used by the aviation and fitness calculators (weight).
    - Disclaimer sentence: add the fitness text.
    - New "## Fitness Calculators" section after the aviation section, with a one-line intro
      ("Calculators for training and exercise. Weights can be entered and shown in the preferred
      weight unit.") and, from 02 on, one entry per calculator in the existing format
      (`### [Name][n]`, one sentence, `---`) plus its link reference.
7. `AGENTS.md`:
    - "Project": list the fitness calculators (as the aviation ones: "listed in
      `constants/calculators.ts` (`category: 'fitness'`)").
    - "Structure": `app/(calculators)/(<category>)/…` already covers `(fitness)`; `docs/plans/`
      mentions `docs/plans/fitness/`.
    - A short "Adding a fitness calculator" section: follow "Adding a calculator"; fields with a
      unit preference (weight) follow steps 1–6 of "Adding an aviation calculator" (base units,
      `unitNumberFieldSchema`, module-level `unitFields`, `formatBaseValue`); reports end with
      `<CalculatorDisclaimer category="fitness" />`, `Info.tsx` has
      `<p>{calculatorDisclaimers.fitness}</p>`; sources and "to verify" rules as in the aviation
      pitfalls.
8. `00-epic.md`: check off 01 (in 02's PR).

## Test cases

- `parseCategory('fitness')` → `'fitness'` (covered by the existing loop over
  `calculatorCategories`).
- `filterCalculators(list, '', 'fitness')` returns only the fitness entries; query + `fitness`
  combines as for the other categories.
- "works with the real calculator list" passes once 02's entry exists.

## Acceptance criteria

- The landing page shows a Fitness section (with the icon) once 02 exists; the filter offers
  "Fitness" and `/?category=fitness` shows only fitness calculators.
- Typecheck enforces the disclaimer and icon for the new category.
- Finance and aviation sections, search and filter behave as before.
- Lint, typecheck, format check and tests pass (on the branch with 02).

## Open questions

- Icon and disclaimer text: see `00-epic.md` (decide before implementing).
