# 16 Arabic

- Branch: `feature/arabic` (from an up-to-date `epic/super-app`, PR into it) · Size: L
- Depends on: 12, 15, and best after 13 and 14 · Can run alongside: nothing that adds texts
- Status: not started

Follow `docs/translating.md` (12), which also has "What a new language needs". Last plan
of the second wave of the [language epic](00-epic.md); rules in the
[shared design](../platform/00-epic.md).

## Goal

The whole app in Arabic at `/ar`, from right to left.

## Decisions

- **Code `ar`, Modern Standard Arabic**, no country version, no dialect (default D4).
- **Digits 0–9 everywhere**, as in all form fields, and as used in aviation. Never ٠–٩.
- **Address the user neutrally.** Use nouns ("حفظ" for "Save") or forms that don't tell the user's
  gender. Where Arabic needs a choice, take the usual masculine form of software and use it
  everywhere.
- **Gregorian dates.** Months by the names used in most software (يناير, فبراير, …).
- **Noto Sans Arabic** for Arabic letters. Poppins has none, and the built-in fonts differ too much
  between systems.
- **Every number and formula in a sentence is isolated** with invisible characters in the message
  itself, so that no component has to know about it.

## Scope

All namespaces, the glossary, direction, font, plural forms, search, number formatting in the
browser's locale.

## Out of scope

- Persian or Urdu, Arabic addresses, right-to-left charts, Islamic calendar, Islamic finance terms
  or products.

## Design

- `locales`, `localeNames.ar: 'العربية'`, `htmlLang.ar: 'ar'`, `localeDirections.ar: 'rtl'` (15; the
  layout, menus, arrow keys and toasts follow from it). Poppins is
  the variable `--font-poppins` already (14).
- **Font:** `Noto_Sans_Arabic` from `next/font/google`, `subsets: ['arabic']`,
  `weight: ['400', '500', '600', '700']`, `variable: '--font-arabic'`, **`preload: false`**. Without
  the last part every language would load it.
  `:lang(ar) body { font-family: var(--font-poppins), var(--font-arabic), sans-serif; }`. No letter
  spacing and no italics for Arabic: both break the joined letters. A little more line height (1.7).
- **Isolation:** in `messages/ar`, wrap each `{argument}` that holds a number, unit or Latin text,
  and each number with its unit, formula or Latin name, in U+2066 and U+2069. In JSON write them as
  `\u2066` and `\u2069`, so that they can be seen. Example: `"سرعة \u2066{speed}\u2069 من اليمين"`.
- **Leave them out** where text leaves the page: `document.title` and descriptions, spreadsheet
  files, file names. One helper, `stripIsolates` in `lib/utils.ts`.
- **Plural forms:** Arabic has six: `zero`, `one`, `two`, `few` (3–10), `many` (11–99), `other` (100
  and fractions). The test of 12 requires all of them. "2" is usually a word of its own form:
  `two {يومان}`.
- **`formatNumber` and `formatPercentage`** use the browser's locale. A browser set to Arabic
  (Egypt) would print ٠–٩. Add `numberingSystem: 'latn'` to both. For the current languages nothing
  changes.
- **Dates** (everyday/02): `ar-u-ca-gregory-nu-latn`.
- **Typing:** some Arabic keyboards type ٠–٩ and `٫`. The text number fields replace `,` with `.`
  today; let them also replace those digits and `٫`. One tested helper, `toWesternDigits`, used
  where the comma is handled.
- **Search:** `foldText` in `lib/filterCalculators.ts` removes only Latin accents today
  (`\u0300-\u036f`). Use `/\p{M}/gu`, which also removes Arabic vowel marks and the hamza above or
  below a letter. Then treat ى as ي, ة as ه, and remove ـ (U+0640). The marked part must still match
  the text on the page.

| English             | Choose                       | Note                                       |
| ------------------- | ---------------------------- | ------------------------------------------ |
| calculator          | حاسبة                        | –                                          |
| compound interest   | الفائدة المركبة              | –                                          |
| loan                | قرض                          | –                                          |
| crosswind           | رياح جانبية                  | the singular ريح is possible; choose one   |
| headwind / tailwind | رياح أمامية / رياح خلفية     | –                                          |
| true airspeed       | السرعة الجوية الحقيقية (TAS) | –                                          |
| density altitude    | ارتفاع الكثافة               | –                                          |
| weight and balance  | الوزن والتوازن               | –                                          |
| training use only   | للتدريب فقط                  | the notice must be as strict as in English |

First suggestions; the glossary decides, with sources for the aviation terms.

## Files to create or change

1. Helpers with tests: `toWesternDigits`, `stripIsolates`, search, number formatting.
2. Font and direction: `app/[locale]/layout.tsx`, `app/globals.css`, `constants/data.ts`.
3. `messages/ar/` and `docs/glossary/ar.md`, in the order of 12.
4. `lib/messageChecks.ts`: for `ar`, every argument is isolated, isolates come in pairs, and no
   other direction character is used.
5. `README.md`, `AGENTS.md`, the epic.

## Test cases

- `toWesternDigits('١٢٫٥')` is `12.5`; `'12,5'` becomes `12.5` as today; `'abc'` stays.
- Plurals for 0, 1, 2, 3, 11, 100: each text with a plural gives the right form.
- A message with `{speed}` outside isolates: the check fails.
- `filterCalculators`: "فائده" finds "الفائدة المركبة".
- `formatNumber(1234.5)` with the environment's locale set to `ar-EG` has the digits 0–9.
- The title of a page contains no U+2066.

## Acceptance criteria

- Every page of the app in Arabic and mirrored; no English left except the allowed names and
  abbreviations.
- In reports, `−5.00 °C`, `15 kt من اليمين` and `1:23:45` read correctly.
- Typing `١٢٫٥` in a number field with a text keypad gives 12.5.
- `/`, `/fi` and `/zh` don't download the Arabic font.
- 320 px: no sideways scrolling on ten pages, the weight and balance calculator among them.
- With a screen reader set to Arabic, a report is read in the right order.

## Open questions

None.
