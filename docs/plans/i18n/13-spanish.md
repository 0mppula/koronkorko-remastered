# 13 Spanish

- Branch: `feature/spanish` (from an up-to-date `epic/super-app`, PR into it) · Size: L
- Depends on: 11, 12 · Can run alongside: 14
- Status: not started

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

| English            | Choose                      | Not                                        |
| ------------------ | --------------------------- | ------------------------------------------ |
| calculator         | calculadora                 | –                                          |
| save (a record)    | guardar                     | salvar                                     |
| share (finance)    | acción                      | –                                          |
| loan               | préstamo                    | crédito (as the main word)                 |
| markup             | margen sobre el coste       | "margen" alone, which is the profit margin |
| crosswind          | viento cruzado              | –                                          |
| tailwind           | viento de cola              | –                                          |
| headwind           | viento de frente            | –                                          |
| true airspeed      | velocidad verdadera (TAS)   | velocidad real                             |
| weight and balance | peso y balance              | "masa y centrado" only as an explanation   |
| one-rep max        | una repetición máxima (1RM) | –                                          |

These are first suggestions. The glossary decides, with sources for the aviation terms.

## Scope

All 15 namespaces (1,057 texts and about 10,300 English words when this was planned, more with later
plans), the glossary, the settings for a new language.

## Out of scope

- Translated addresses, catalogues of Spanish-speaking authorities, changes to English texts. A
  mistake found in English gets its own small pull request.

## What a new language needs

1. `constants/data.ts`: `locales`, `localeNames` (`es: 'Español'`), in the order en, fi, sv, es, zh,
   ar.
2. `messages/es/*.json` with every namespace, and `docs/glossary/es.md`.
3. `i18n/messages.ts`, if it lists languages.
4. Everything that uses `Record<Locale, …>` becomes a type error until it is filled in.
5. The sitemap, `hreflang`, the setting, the API and the tests follow from `locales`.
6. `README.md` and `AGENTS.md`: the list of languages.
7. The privacy page and, if merged, the consent texts, with the sentence that the English text
   applies.

Write this list into `docs/translating.md`, so that 14 and 16 can follow it.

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

As in "What a new language needs". One commit per group of namespaces, each passing the tests:
settings and `units`, `common`, `nav`, `preferences`, `footer`, `premium`, `landing`, `calculators`;
then the areas; then `validation`; then the Info pages. Add `es` to `locales` in the **first**
commit only if every file exists; until then keep the folder out of the branch's `locales` and copy
the missing files from English last. The branch is merged only when everything is translated.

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

## Open questions

None.
