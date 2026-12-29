# 06 Aviation Calculators

Branch: `feature/i18n-aviation` (from an up-to-date `epic/i18n`, after 04). Independent of 05 and 07.

## Goal

Translate the forms and reports of the 12 aviation calculators: crosswind, wind triangle, density
altitude, fuel planning, true airspeed, time-speed-distance, heading, cloud base, glide distance,
turn performance, descent planning, weight and balance (and any aviation calculator merged before
this PR). Info pages are 08, validation messages and calculation toasts 09.

## Strings and sources

Per calculator in `app/(calculators)/(aviation)/<x>-calculator/`: `Calculator.tsx` (labels,
"(optional)" suffixes, placeholders, select options, "Solve For" radio groups, the weight and
balance station rows and buttons) and `Report.tsx` (`ReportGroup` headers, conditional headers,
messages, the weight and balance table). All are rendered on the client (`useTranslations`).
Namespace `aviation`, one object per calculator.

Option lists in `constants/data.ts`: `timeSpeedDistanceSolveForOptions`, `variationDirections`,
`windTypes`, `descentSolveForOptions`, `descentInputOptions`, `stationTypes`. `fuelTypes` keeps its
`label` ("AVGAS", "Jet A" are product names, read by `getFuelTypeLabel`).

Strings built in code:

| Source                                                                       | Before                                                                                                                                               | Now                                                                                                                                                                          |
| ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `crosswind-calculator/Report.tsx`                                            | `' from the right'`/`' from the left'` appended; `'Headwind'`/`'Tailwind'`; `` `Gust ${...}` ``; `` `${direction} at ${speed} gusting ${gust}` ``    | `crosswindFromRight`/`crosswindFromLeft` (`{speed}`), `headwind`/`tailwind`, `gustHeadwind`/`gustTailwind`, `windValue`/`windGustValue` (`{direction}`, `{speed}`, `{gust}`) |
| `wind-triangle-calculator/Report.tsx`                                        | `' right'`/`' left'` appended to the WCA; `` `${direction} at ${speed}` ``                                                                           | `correctionRight`/`correctionLeft` (`{angle}`), `windValue`                                                                                                                  |
| `heading-calculator/Report.tsx`                                              | `'Not calculated (no deviation correction)'`                                                                                                         | `notCalculatedNoDeviation`                                                                                                                                                   |
| `true-airspeed-calculator/Report.tsx`                                        | `` `Above ${formatAltitude(tropopause)} (not calculated)` ``                                                                                         | `aboveNotCalculated` (`{altitude}`)                                                                                                                                          |
| `descent-planning-calculator/Report.tsx`                                     | `` `Start descent ${formattedDistance} before the target` ``                                                                                         | `startDescentBefore` (`{distance}`)                                                                                                                                          |
| `fuel-planning-calculator/Report.tsx`                                        | `'Total Fuel (mass)'`/`'Total Fuel (volume)'`                                                                                                        | `totalFuelMass`/`totalFuelVolume`                                                                                                                                            |
| `weight-and-balance-calculator/Calculator.tsx`                               | default station names; `` `Station ${n}` `` (row heading, `aria-label`, new row name); `` `Remove station ${n}` ``                                   | `defaultStations.*`, `stationNumber`, `removeStationNumber` (`{number}`)                                                                                                     |
| `weight-and-balance-calculator/Report.tsx`                                   | table headers; `'Not available'`; `` `Exceeds the maximum takeoff weight by ${...}` ``; `` `Within the maximum takeoff weight (${...} remaining)` `` | `station`/`weight`/`arm`/`moment`, `notAvailable`, `exceedsMaxTakeoffWeight`/`withinMaxTakeoffWeight` (`{amount}`)                                                           |
| `lib/units.ts` `formatVariation`                                             | `` `${degrees}° E` `` / `W`                                                                                                                          | Unchanged (Decided 1)                                                                                                                                                        |
| `lib/utils.ts` `formatHoursMinutes`, `formatMinutes`, `formatMinutesSeconds` | `"1 h 30 min"`                                                                                                                                       | Unchanged (decided in 03)                                                                                                                                                    |

Size: 166 `en` keys (options 13, crosswind 18, wind triangle 12, density altitude 8, fuel planning
15, true airspeed 9, time-speed-distance 4, heading 11, cloud base 7, glide distance 14, turn
performance 12, descent planning 13, weight and balance 30), one PR.

## Approach

- Namespace `aviation`: one object per calculator id (`aviation.crosswind.*`) plus
  `aviation.options.<list>.<value>`, where `<list>` is the constant's name. The option values are
  valid keys, so the lists only lost their English `label` (no ids, unlike finance); keys like
  `` `options.windTypes.${type.value}` `` are typed without casts because the lists are `as const`.
- Per-calculator keys only (as finance Decided 4): nothing is reused from `units.*`, because the
  context differs in Finnish (weight and balance "Massa" vs `units.quantities.weight` "Paino",
  time-speed-distance "Matka" vs `units.quantities.distance` "Etäisyys"); no `common.*` key
  matches.
- Whole-phrase keys with ICU arguments; translated fragments are never concatenated. Arguments are
  the strings the code formatted before (`formatBaseValue`, `formatDegrees`, `String(index + 1)`),
  so numbers look as today (Decided 2 in `00-epic.md`). Conditional headers are separate keys.
- Labels and side words still derive from the displayed value (AGENTS.md "Derive labels from the
  displayed value"): a crosswind shown as 0 has no side and is a headwind, a WCA shown as 000° has
  no side. Only the text changed, not the logic.
- Abbreviations used alone are keys with the same text in every locale (`densityAltitude.qnh`,
  `trueAirspeed.cas`, `turnPerformance.tas`), like `finance.priceToEarningsRatio.eps`.
- Weight and balance default station names: `defaultValues` is built in the component with
  `useMemo` on `t` (use-intl memoizes the translator, so it only changes with the locale or the
  messages), and `initialFormValues` (`withRowIds`) is memoized on it. `addStation` names new rows
  with `stationNumber`. No logic identifies a station by its name (the fuel row is found by `type`,
  rows are matched by `rowId`, the schema only checks the length, and `useCalculator` compares saved
  form data with the form, never with the defaults). Rows already in the form and saved
  calculations keep their text when the language changes. Every default name is at most 30
  characters (the name field's limit).
- The glide distance report keeps its `windTypes.find(...)` guard and looks the label up by the
  found value.
- `heading-calculator/Report.tsx` has no `'use client'` but is rendered by `Calculator.tsx`, so it
  uses `useTranslations`.

## Decided

1. **Abbreviations stay untranslated** in every locale: TAS, CAS, IAS, QNH, QFE, ISA, AGL, MSL,
   METAR, CG, and E/W in `formatVariation` (former open question 1); L/R where used as
   abbreviations. Full terms next to them are translated.
2. **Terminology:** official Finnish (Traficom) and Swedish (Transportstyrelsen) terms are
   preferred, and a source is cited only if it was opened. No official source could be opened:
   EUR-Lex (FI/SV versions of SERA 923/2012 and Air Ops 965/2012) returned no content to the fetch
   tool in HTML, TXT, PDF or ELI form, and the Traficom site search only works in a browser. The
   terms were flagged and reviewed by the owner. Non-official support from Wikipedia pages that were
   opened: fi "Ilmanopeus" (kalibroitu ilmanopeus, tosi-ilmanopeus, maanopeus); sv "True airspeed"
   (Machtal; it says GS is called "Ground Speed" even in Swedish civil aviation); sv "Magnetisk
   deviation" (deviation, deviationstabell, missvisning); article titles from the Wikipedia
   language links: fi Tiheyskorkeus, Kastepiste, Eranto, Eksymä; sv Molnbas, Glidtal, Lastfaktor,
   Daggpunkt.
3. **Owner changes to the proposal (fi):** "Kuormitusmonikerta" (load factor), "Kääntymisnopeus"
   (rate of turn), "Suurin sallittu lentoonlähtömassa" (maximum takeoff weight, also in the
   exceeds/within messages).
4. **Open items from 03 and 04:** the unit terms (Momenttivarsi/Hävarm, Maamailit/Engelska mil,
   Pystynopeus/Vertikalhastighet) and the calculator names and descriptions (true airspeed,
   heading, turn, descent, wind triangle) stay as they were, except the Swedish heading name and
   description, which now use "styrd kurs" like the forms: "Kalkylator för styrd kurs". The
   Finnish turn performance description now says "kääntymisnopeus" and "kuormitusmonikerta", like
   the form (Decided 3).
5. **English unchanged:** no typos found; the mixed casing (Title Case labels, sentence case radio
   options) stays.
6. **One PR.**

## Translations

The `en`/`fi`/`sv` texts are in `messages/<locale>/aviation.json` (reviewed by the owner before
implementing). 12 opened the official sources that Decided 2 couldn't and changed several terms: the
glossaries [fi](../../glossary/fi.md) and [sv](../../glossary/sv.md) have the words in use, with
their sources. Main terms as they were in this plan:

| en                                         | fi                                                  | sv                                        |
| ------------------------------------------ | --------------------------------------------------- | ----------------------------------------- |
| True course / true heading                 | Tosi suunta / tosi ohjaussuunta                     | Rättvisande kurs / rättvisande styrd kurs |
| Magnetic / compass heading                 | Magneettinen ohjaussuunta / kompassiohjaussuunta    | Missvisande styrd kurs / kompasstyrd kurs |
| Variation / deviation correction           | Eranto / eksymäkorjaus                              | Missvisning / deviationskorrektion        |
| True / calibrated airspeed                 | Tosi ilmanopeus / kalibroitu ilmanopeus             | Sann / kalibrerad flyghastighet           |
| Groundspeed                                | Maanopeus                                           | Markfart                                  |
| Pressure / density altitude                | Painekorkeus / tiheyskorkeus                        | Tryckhöjd / densitetshöjd                 |
| Trip / reserve / taxi / extra fuel         | Matka- / vara- / rullaus- / lisäpolttoaine          | Färd- / reserv- / taxi- / extrabränsle    |
| Load factor / rate of turn                 | Kuormitusmonikerta / kääntymisnopeus                | Lastfaktor / svänghastighet               |
| Top of descent                             | Laskeutumisen aloituspiste                          | Nedstigningspunkt                         |
| Station / weight / arm / center of gravity | Kuormauspaikka / massa / momenttivarsi / painopiste | Lastplats / vikt / hävarm / tyngdpunkt    |
| Maximum takeoff weight                     | Suurin sallittu lentoonlähtömassa                   | Maximal startvikt                         |

"Solve For" is "Laskettava"/"Lös ut", so it doesn't read like the "Laske"/"Beräkna" submit
button. "(optional)" follows the gender in Swedish ("valfri" for en-words, "valfritt" for
ett-words and the placeholder).

## Files changed

1. The 12 calculator folders (`Calculator.tsx`, `Report.tsx`).
2. `constants/data.ts` (English labels removed from the six lists), `lib/utils.test.ts`,
   `i18n/messages.ts`.
3. `messages/{en,fi,sv}/aviation.json`, `messages/sv/calculators.json` (heading name and
   description), `messages/fi/calculators.json` (turn performance description).
4. `docs/plans/i18n/00-epic.md` (checklist, Decided 5), `03-shared-ui-and-nav.md` and
   `04-landing-and-metadata.md` (open items point here), `AGENTS.md`.

## Completeness check

- `messages/messages.test.ts` and `i18n/messages.test.ts` pass.
- `lib/utils.test.ts`: every aviation option list has exactly its values as keys in `en`
  `aviation.options`.
- Searched the 24 touched component files with case-sensitive `grep -E` for the patterns in 03
  (JSX text, attributes, toasts, word-only lines) and for `' from the`, `` `Gust ``, `' right'`,
  `' left'`, `' at `, `gusting`, `Not calculated`, `` `Above ``, `Start descent`, `Not available`,
  `Exceeds`, `Within`, `` `Station ``, `Remove station`, `header: '`, `\.label\b`, `shortLabel="`
  (also in `constants/data.ts`) and for capitalized string literals. The only matches are false
  positives: a `<` comparison in `crosswind-calculator/Report.tsx`
  (`toDisplayed(baseValue) < 0`), the identifier line `isTailwind(gustHeadwind)`, and
  `fuelType.label` (AVGAS, Jet A) in the fuel planning and weight and balance calculators.
- Manual check in `fi` and `sv` (owner): every aviation calculator with a calculation in two unit
  systems; crosswind from the left and right, a tailwind and a gust; heading without a deviation
  correction; TAS above the tropopause; weight and balance defaults, adding a station, the table at
  320 px; saved calculations load.

## Acceptance criteria

- Forms and reports of all 12 aviation calculators follow the selected language; saved
  calculations load unchanged; `en` unchanged.
- Lint, typecheck, format check, tests and build pass.
