# 07 Fitness Calculators

Branch: `feature/i18n-fitness` (from an up-to-date `epic/i18n`, after 04). Independent of 05 and 06.

## Goal

Translate the forms and reports of the 4 fitness calculators: one-rep max, heart rate zones,
calories burned, running pace. Info pages are 08, validation messages 09.

## Strings and sources

Per calculator in `app/(calculators)/(fitness)/<x>-calculator/`: `Calculator.tsx` and `Report.tsx`
(client components). Namespace `fitness`, one object per calculator.

| Calculator       | Strings that need care (from the current code)                                                                                                                                                                                  |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| one-rep max      | "Estimated 1RM (Epley)", "(Brzycki)": formula names in the header; percentage table rows                                                                                                                                        |
| heart rate zones | `` `Maximum Heart Rate (${isMaxHeartRateMeasured ? 'measured' : 'estimated'})` `` → two whole-phrase keys; method values ("Heart rate reserve (Karvonen)", "Percentage of maximum heart rate"); table headers and "Zone {zone}" |
| calories burned  | "Activity" select with `fitnessActivities` labels (15, from the Compendium); `` `${met.toFixed(1)} MET, code ${compendiumCode}` `` → key with `{met}` and `{code}` arguments                                                    |
| running pace     | "Solve For" radio group from `runningPaceSolveForOptions`; report headers built per solved field                                                                                                                                |

Formatter words used here (`bpm`, `kcal`, `min`, `s`, `" /km"` after the pace) follow 03's
decision. Reps, percentages and heart rates stay formatted in fixed `en-US` (open question 2 in
`00-epic.md`).

Rough size: ~120 strings plus the 15 activity labels.

## Approach

- `fitnessActivities` keep `value`, `met` and `compendiumCode`; labels by value
  (`fitness.activities.<value>`), as decided in open question 4 of `00-epic.md`.
- Formula names (Epley, Brzycki) are proper names; whether the words around them are translated
  follows the same open question.

## Files to create or change

1. The 4 calculator folders.
2. `constants/data.ts` (remove English labels no longer read), `lib/utils.ts` (`getFitnessActivity`
   still returns the entry; `label` removed if unused) + test.
3. `messages/{en,fi,sv}/fitness.json`.
4. `docs/plans/i18n/00-epic.md` checklist.

## Completeness check

- `messages/messages.test.ts` passes.
- `fitnessActivities` and `runningPaceSolveForOptions` have a label key for every `value` (test
  iterates the lists).
- Search the touched files for leftover literal text (patterns in 03).
- Manual check in `fi` and `sv`: each calculator with kg/lb and km/mi; heart rate zones with
  measured and estimated maximum; every activity in the select fits at 320 px.

## Acceptance criteria

- Forms and reports of all fitness calculators follow the selected language; saved calculations
  (stored activity `value`s) load unchanged; `en` unchanged.
- Lint, typecheck, format check and tests pass.

## Open questions

None beyond the epic's (activity names: open question 4 in `00-epic.md`).
