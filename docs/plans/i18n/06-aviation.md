# 06 Aviation Calculators

Branch: `feature/i18n-aviation` (from an up-to-date `epic/i18n`, after 04). Independent of 05 and 07.

## Goal

Translate the forms and reports of the 12 aviation calculators: crosswind, wind triangle, density
altitude, fuel planning, true airspeed, time-speed-distance, heading, cloud base, glide distance,
turn performance, descent planning, weight and balance (and any aviation calculator merged before
this PR). Info pages are 08, validation messages 09.

## Strings and sources

Per calculator in `app/(calculators)/(aviation)/<x>-calculator/`: `Calculator.tsx` (labels,
"(optional)" suffixes, placeholders, radio group labels, select options, tooltips) and `Report.tsx`
(section headers, `ReportGroup` headers, messages). Client components. Namespace `aviation`, one
object per calculator.

Option lists in `constants/data.ts`: `fuelTypes` ("AVGAS", "Jet A" are product names, kept),
`windTypes`, `timeSpeedDistanceSolveForOptions`, `variationDirections`, `descentSolveForOptions`,
`descentInputOptions`, `stationTypes`.

Strings built in code that need care (examples from the current code):

| Source                                                      | Today                                                                                           | Approach                                                                                                                      |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `crosswind-calculator/Report.tsx`                           | `' from the right'`/`' from the left'` appended; `'Headwind'`/`'Tailwind'`; `` `Gust ${...}` `` | Whole-phrase keys with the value as an argument (`{value} from the right`), separate keys for gust headwind and gust tailwind |
| `wind-triangle-calculator/Report.tsx`                       | `' right'`/`' left'` appended to the WCA                                                        | Whole-phrase keys with arguments                                                                                              |
| `heading-calculator/Report.tsx`                             | `'Not calculated (no deviation correction)'`                                                    | Key                                                                                                                           |
| `true-airspeed-calculator/Report.tsx`                       | `` `Above ${formatAltitude(tropopause)} (not calculated)` ``                                    | Key with `{altitude}` argument                                                                                                |
| `weight-and-balance-calculator/Report.tsx`                  | table headers "Weight", "Arm", "Moment", station names                                          | Keys; user-entered station names are not translated                                                                           |
| `lib/units.ts` `formatVariation`                            | `` `${degrees}° E` `` / `W`                                                                     | Cardinal letters: see Open questions                                                                                          |
| `lib/utils.ts` `formatHoursMinutes`, `formatMinutesSeconds` | `"1 h 30 min"`                                                                                  | As decided in 03                                                                                                              |

Rough size: ~15–20 strings per `Calculator.tsx`, ~15–25 per `Report.tsx`, ~450 for the category.
If the PR gets too large, split it in two (e.g. wind and performance calculators; planning and
weight and balance).

## Approach

- Labels and side words derive from the **displayed** value as today (AGENTS.md "Derive labels
  from the displayed value"); only the text changes, not the logic.
- Aviation abbreviations (TAS, CAS, GS, WCA, QNH, ISA, OAT, MSL, AGL, TOD) and unit symbols stay as
  in the source language unless open question 2 below decides otherwise; full terms next
  to them are translated.
- Numbers stay fixed `en-US` (Decided 2 in `00-epic.md`).

## Files to create or change

1. The 12 calculator folders (`Calculator.tsx`, `Report.tsx`).
2. `constants/data.ts` (remove English labels no longer read), `lib/utils.ts`/`lib/units.ts` + tests
   only if a formatter takes labels.
3. `messages/{en,fi,sv}/aviation.json`.
4. `docs/plans/i18n/00-epic.md` checklist.

## Completeness check

- `messages/messages.test.ts` passes.
- Each aviation option list has a label key for every `value` (test iterates the lists).
- Search the touched files for leftover literal text (patterns in 03), plus string concatenation
  with words (`' from the`, `` `Gust ``).
- Manual check in `fi` and `sv`: every aviation calculator with a calculation in two unit systems;
  crosswind from the left and right, tailwind and gust; heading without deviation; TAS above the
  tropopause; weight and balance table at 320 px.

## Acceptance criteria

- Forms and reports of all aviation calculators follow the selected language; `en` unchanged.
- Lint, typecheck, format check and tests pass.

## Open questions

1. **Cardinal letters in `formatVariation`** (`E`/`W`): keep the international letters
   (**recommended**, matches charts), or localize (example: Finnish "I"/"L", Swedish "O"/"V").
2. **Aviation terminology:** whether terms follow official Finnish and Swedish usage
   (Traficom/Transportstyrelsen) and who checks them. Decided 5 in `00-epic.md` covers only the
   general review (Finnish by the owner, Swedish by a native speaker).
