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
decision. Reps, percentages and heart rates stay formatted in fixed `en-US` (Decided 2 in
`00-epic.md`).

Size: 49 `en` keys (one-rep max 8, heart rate zones 12, calories burned 7, running pace 4, options
18 including the 15 activities), one PR.

## Approach

- Namespace `fitness`: one object per calculator id (`fitness.oneRepMax.*`) plus
  `fitness.options.<list>.<value>`, where `<list>` is the constant's name, as in aviation (06).
  The values are valid keys, so no ids are needed; keys like
  `` `options.fitnessActivities.${activity.value}` `` are typed without casts.
- `fitnessActivities` keep `value`, `met`, `compendiumCode` and, until 08, their English `label`:
  the calories burned Info page still lists the activities from it (like `calculatorDisclaimers`
  in 03). The select and the report read the messages. `runningPaceSolveForOptions` lost its
  `label`.
- The heart rate method is looked up by value (`heartRateZones.methods.<method>`); measured and
  estimated maximum heart rate are separate keys; `zoneNumber` (`Zone {zone}`) gets
  `String(zone)`.
- The MET row is `metValue` (`{met} MET, code {code}`) with `met.toFixed(1)` and the code string
  (keeps its leading zero). The running pace report keeps its per-field groups; only the headers
  come from `t`.
- Per-calculator keys only (finance Decided 4); nothing is reused from `units.*` or `aviation.*`.

## Decided

1. **Abbreviations and proper names** stay untranslated: 1RM (as an abbreviation), MET, bpm, kcal,
   and the formula names Epley, Brzycki, Tanaka, Karvonen (Decided 4 in `00-epic.md`). "MET" used
   alone is still a key (`caloriesBurned.met`), like `aviation.densityAltitude.qnh`.
2. **Activity labels are translated** (Decided 4); Compendium codes, MET values and every number
   and unit inside a label (mph, km/h, min/mile, W, reps) stay exactly as in English. "2.8 to 3.4
   mph" is written "2.8–3.4 mph" in `fi` and `sv`; the Compendium's own hyphens ("6-6.3 mph") are
   kept.
3. **Same words as aviation (06):** "Solve For" is "Laskettava"/"Lös ut"; Distance and Time are
   "Matka"/"Sträcka" and "Aika"/"Tid", as in time-speed-distance. "(optional)" is "(valinnainen)"
   in Finnish and follows the gender in Swedish: vilopuls and maxpuls are en-words, so "(valfri)".
4. **Short table words** so the heart rate zones table fits at 320 px: "Alue {zone}"/"Zon {zone}"
   instead of "Sykealue"/"Pulszon".
5. **Calculator names and descriptions (04):** the form terms follow them (nostettu paino,
   toistomäärä, harjoituskuorma; vikt som lyfts, repetitioner, träningsvikt; leposyke, maksimisyke;
   vilopuls, maxpuls; laji, kehonpaino, kesto; aktivitet, kroppsvikt, tid; vauhti, aika, matka;
   tempo, tid, sträcka). Only change: the Finnish one-rep max description now says "ykkösmaksimisi
   (1RM)", linking the name to the "1RM" in the report.
6. **English unchanged:** no typos found in the fitness forms and reports.

## Translations

The `en`/`fi`/`sv` texts are in `messages/<locale>/fitness.json` (reviewed by the owner before
implementing, checked again in 12; the words in use are in the glossaries
[fi](../../glossary/fi.md) and [sv](../../glossary/sv.md)). Main terms:

| en                                           | fi                                            | sv                                           |
| -------------------------------------------- | --------------------------------------------- | -------------------------------------------- |
| Weight lifted / reps / load                  | Nostettu paino / toistot / kuorma             | Vikt som lyfts / repetitioner / träningsvikt |
| Estimated 1RM / % of 1RM                     | Arvioitu 1RM / % 1RM:stä                      | Uppskattat 1RM / % av 1RM                    |
| Resting / maximum heart rate                 | Leposyke / maksimisyke                        | Vilopuls / maxpuls                           |
| Heart rate reserve / zone / range            | Sykereservi / alue / sykeväli                 | Pulsreserv / zon / pulsintervall             |
| Activity / body weight / duration            | Laji / kehonpaino / kesto                     | Aktivitet / kroppsvikt / tid                 |
| Calories burned                              | Kulutetut kalorit                             | Förbrända kalorier                           |
| Solve for / pace / time / distance           | Laskettava / vauhti / aika / matka            | Lös ut / tempo / tid / sträcka               |
| Walking / hiking / running / bicycling       | Kävely / patikointi / juoksu / pyöräily       | Gång / vandring / löpning / cykling          |
| Swimming laps, freestyle                     | Ratauinti, vapaauinti                         | Bassängsimning, crawl                        |
| Weight training / moderate / vigorous effort | Voimaharjoittelu / kohtalainen / kova rasitus | Styrketräning / måttlig / hård ansträngning  |

## Files changed

1. The 4 calculator folders (`Calculator.tsx`, `Report.tsx`).
2. `constants/data.ts` (`runningPaceSolveForOptions` without labels, comments), `lib/utils.test.ts`,
   `i18n/messages.ts`.
3. `messages/{en,fi,sv}/fitness.json`, `messages/fi/calculators.json` (one-rep max description).
4. `docs/plans/i18n/00-epic.md` (checklist), `08-info-pages.md` (activity names), `AGENTS.md`.

## Completeness check

- `messages/messages.test.ts` and `i18n/messages.test.ts` pass.
- `lib/utils.test.ts`: `fitnessActivities` and `runningPaceSolveForOptions` have exactly their
  values as keys in `en` `fitness.options`; every `en` activity label equals the constant's
  `label`; every `fi` and `sv` activity label has the same numbers and units as `en`
  (`<?\d+(\.\d+)?`, `mph`, `km/h`, `min/mile`, `W`).
- The messages with `<` (`<10 mph`, `<100 W`) and the arguments were formatted with use-intl's
  `createTranslator` in all three locales: no parse errors (a `<` before a digit is text in ICU).
- Searched the 8 touched component files with case-sensitive `grep -E` for the patterns in 03
  (JSX text, attributes including `value="`, toasts, word-only lines) and for `(header|label): '`,
  `\.label\b`, `shortLabel="`, words before `{`, template literals with words, capitalized string
  literals, `? 'x' : '`, and `Zone |MET, code|measured|estimated|Karvonen|Epley|Brzycki|Select an`.
  The only matches are false positives: the `export default` lines and the key names
  `oneRepMax.estimatedOneRepMaxEpley`/`Brzycki`. In `constants/data.ts`, `label: '` only matches
  `fuelTypes` (product names, 06) and `fitnessActivities` (kept for the Info page until 08).
- Manual check in `fi` and `sv` (owner): each calculator with kg/lb and km/mi; heart rate zones
  with measured and estimated maximum and the table at 320 px; one-rep max above 10 reps (accuracy
  note); every activity in the select at 320 px; running pace solving for each field; saved
  calculations load.

## Acceptance criteria

- Forms and reports of all fitness calculators follow the selected language; saved calculations
  (stored activity `value`s) load unchanged; `en` unchanged.
- Lint, typecheck, format check, tests and build pass.
