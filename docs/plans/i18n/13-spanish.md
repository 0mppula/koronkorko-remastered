# 13 Spanish

- Branch: `feature/spanish` (from an up-to-date `epic/super-app`, PR into it) · Size: L
- Depends on: 11, 12 · Can run alongside: 14
- Status: done

Follow `docs/translating.md` (12) and "Translations" in `AGENTS.md`. Part of the second wave of the
[language epic](00-epic.md) and the [shared design](../platform/00-epic.md).

## Goal

The whole app in Spanish at `/es`.

## Decisions

- **Code `es`, neutral Spanish** that reads well in Spain and Latin America (default D4). No country
  version.
- **"Tú"**, as in most apps. No "vosotros": it is only used in Spain.
- **Numbers don't change with the language**, as for the other languages (`en-US` for aviation and
  fitness, the currency's own way for money).
- **Where words differ between countries**, take the one understood everywhere, and write it down in
  the glossary.

| English            | Choose                    | Not                                        |
| ------------------ | ------------------------- | ------------------------------------------ |
| calculator         | calculadora               | –                                          |
| save (a record)    | guardar                   | salvar                                     |
| share (finance)    | acción                    | –                                          |
| loan               | préstamo                  | crédito (as the main word)                 |
| markup             | margen sobre el costo     | "margen" alone, which is the profit margin |
| crosswind          | viento cruzado            | –                                          |
| tailwind           | viento de cola            | –                                          |
| headwind           | viento de frente          | –                                          |
| true airspeed      | velocidad verdadera (TAS) | velocidad real                             |
| weight and balance | peso y balance            | "masa y centrado" only as an explanation   |
| one-rep max        | repetición máxima (1RM)   | –                                          |

The [glossary](../../glossary/es.md) decides, with sources for the aviation terms.

## Scope

All 19 namespaces (1,195 texts and about 11,800 English words after 12, more with later plans), the glossary, the settings for a new language.

## Out of scope

- Translated addresses, catalogues of Spanish-speaking authorities, changes to English texts. A
  mistake found in English gets its own small pull request.

## What a new language needs

The list is in [translating.md](../../translating.md), as it turned out here.

## Things to look at

- Spanish is about a quarter longer than English. Check buttons, tabs and table headings at 320 px.
  Shorten the words, not the letters.
- `¿…?` for questions, no exclamation marks.
- Decimal commas in form fields work already; sentences keep the English number format as in the
  other languages.
- Search on the landing page ignores accents ("interes" finds "interés"). Test it.
- `validation.generic` uses "{field}: el valor …", so that nothing has to agree with the field's
  gender.

## Files to create or change

As in "What a new language needs". Commits: the glossary; all texts with the settings and the tests;
the corrections and what the pages needed; the documents.

## Test cases

The tests of 12 run for `es` by themselves. In addition:

- `filterCalculators`: "interes compuesto" and "compound interest" both find the same calculator.
- `createUserPreferencesSchema` accepts `es`.
- Route test: header `X-Locale: es` answers in Spanish.

## Acceptance criteria

- `/es` and every calculator, Info page, window, toast and error is in Spanish; `/es` is in the
  sitemap and in every page's `hreflang`.
- The checker's list is in the pull request and each point is answered.
- Nothing is cut off at 320 px on ten pages, the longest one of each area among them.
- The other languages have no changes.

## Built differently

- **One commit for all texts.** The tests of 12 want a folder for every language in `locales` and the
  other way round, and no English text left. Half a language can't pass them.
- **"Costo", not "coste".** "Costo" is the word in all of America and is understood in Spain. The
  Spanish investor guide of Texas and Spanish Wikipedia have it.
- **"Repetición máxima (1RM)"** without "una", as in the sources.
- **ICAO is OACI** in Spanish. Other organizations (FAA) and all abbreviations stay.
- **Two changes in the code**, because the words are longer. Links to other calculators inside a
  sentence now wrap: two Info pages were wider than a phone. The report of the glide distance takes
  the name of the wind from `crosswind`, so that the narrow select can say only "Frente" or "Cola".
  The texts of the other languages are the same as before.
- **UNTERM and ICAO's own Spanish texts could not be opened.** The aviation terms come from the EU
  regulations and from the authorities of Spain, Argentina, Bolivia, Mexico and Brazil.

## Open questions

None.
