# 04 Landing Page and Metadata

Branch: `feature/i18n-landing-metadata` (from an up-to-date `epic/i18n`, after 03).

## Goal

Translate the landing page, the calculator list (names, descriptions, categories) everywhere it is
used, search, and all page metadata.

## Strings and sources

| Source                                                                    | Strings                                                                                             | Rendered on                     | Namespace     |
| ------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------- | ------------- |
| `constants/calculators.ts`: `calculators[].name`, `.description`          | 28 + 28                                                                                             | server and client               | `calculators` |
| `constants/calculators.ts`: `calculatorCategories[].label`                | "Finance", "Aviation", "Fitness"                                                                    | server and client               | `calculators` |
| `app/page.tsx`                                                            | "Choose a Calculator", category headings, sr-only "{category} calculator", "Featured Apps"          | server                          | `landing`     |
| `constants/data.ts`: `featuredApps`                                       | 4 names (proper names, kept) and descriptions                                                       | server                          | `landing`     |
| `app/CalculatorSearch.tsx`                                                | "Search calculators...", `aria-label`s, "All", sr-only count (`calculator`/`calculators`, a plural) | client                          | `landing`     |
| `app/layout.tsx` `metadata`                                               | "Home - KoronKorko", site description                                                               | server                          | `landing`     |
| every calculator `page.tsx` (`metadata` from `getCalculatorWithPathname`) | `` `${calculator.name} - ${appName}` ``, `calculator.description`; the `<TypographyH1>` name        | server                          | `calculators` |
| `app/auth/callback/page.tsx` `metadata`                                   | "Redirecting - KoronKorko"                                                                          | server                          | `landing`     |
| `app/thank-you/page.tsx`                                                  | "Thank You", congratulations text, "Calculators" (`common.calculators`)                             | server                          | `landing`     |
| `app/manifest.ts`                                                         | description                                                                                         | server, fetched without cookies | — (English)   |

## Approach

- **Keys:** every calculator has a camelCase `id` (the url without `-calculator`):
  `calculators.<id>.name`, `.description`; categories are `calculators.categories.<value>`.
  `constants/calculators.ts` keeps `id`, `url` and `category` (English `name`, `description` and
  category `label` removed); `featuredApps` get `id`s (`landing.appDescriptions.<id>`, names are
  proper names and stay). `getCalculatorWithPathname` is unchanged. No helper in `lib/` (it doesn't
  call next-intl): pages call ``t(`${calculator.id}.name`)``, typed without casts.
- **Calculator pages:** all 28 `page.tsx` replace `export const metadata` with
  `generateMetadata` (`` `${name} - ${appName}` `` and the description) and become async with the
  H1 from the same key.
- **Layout and auth callback:** `generateMetadata` with `landing.homeTitle` + `landing.description`
  and `landing.redirectingTitle`.
- **Landing page:** async; builds the translated list (`name`, `description`) plus
  `englishName` from `loadMessages('en')` and passes it to `filterCalculators`. Category headings,
  sr-only texts (`landing.categoryCalculator.<value>`, one key per category so `fi`/`sv` can use
  compounds) and featured app descriptions come from messages.
- **Search** (`lib/filterCalculators.ts`): matches the shown name, the shown description or the
  English name, case- and accent-insensitively (NFD, combining marks U+0300–U+036F removed,
  lowercase), so `paa` finds `pää` and an English search works in `fi`/`sv`. `splitHighlight`
  uses the same folding on the NFC text and maps matches back, so highlights keep their accents.
- **CalculatorSearch:** placeholder, `aria-label`s, "All", category labels and the sr-only count
  (`landing.calculatorCount`, the first ICU plural).
- **`app/manifest.ts` stays English** (one-line comment): Next 14.1 renders
  `<link rel="manifest">` without `crossorigin` (`next/dist/lib/metadata/generate/basic.js`), and
  MDN (Web app manifest, "Deploying a manifest") says credentials need
  `crossorigin="use-credentials"` even on the same origin, so the locale cookie never reaches it.

## Files changed

1. `constants/calculators.ts`, `constants/data.ts` (`featuredApps`), 28 calculator `page.tsx`.
2. `app/page.tsx`, `app/CalculatorSearch.tsx`, `app/layout.tsx`, `app/auth/callback/page.tsx`,
   `app/thank-you/page.tsx`, `app/manifest.ts` (comment only).
3. `lib/filterCalculators.ts` + test, `i18n/messages.ts`.
4. `messages/{en,fi,sv}/{calculators,landing}.json`.
5. `docs/plans/i18n/00-epic.md` checklist, `AGENTS.md`, `docs/plans/_template.md`.

## Translations

Reviewed by the owner before implementing (Swedish still needs the native review in Decided 5).
Aviation names and descriptions (true airspeed, heading, turn, descent, wind triangle) were
reviewed in 06; only the Swedish heading name and description changed. "Featured Apps" is
"Esittelyssä" in Finnish: the heading doesn't wrap and about 14 characters fit at 320 px.

## Completeness check

- `messages/messages.test.ts` and `i18n/messages.test.ts` pass.
- `lib/filterCalculators.test.ts`: one `en` name and description per calculator id and no other
  keys, ids follow the url, category labels for every category; translated example lists,
  accents in text and query, NFD, English name matches with categories, accent-insensitive
  highlighting.
- Searched the 38 touched `.ts`/`.tsx` files for the patterns in 03: no JSX text, attributes or
  toasts left; the word-only matches are identifiers (`highlightClassName`, `part.text`).
  `calculator.name`/`.description` remain only in `app/page.tsx` on the translated list.
- Manual check in `fi` and `sv` (owner): landing page, search with and without results, English
  and accent-free queries, category filter, tab titles on the landing page and three calculators,
  thank-you page, the "Featured Apps" heading at 320 px.

## Acceptance criteria

- Landing page, search, filter and every page title and description follow the selected language;
  `en` unchanged.
- Lint, typecheck, format check, tests and build pass.

## Decided

1. **Search across languages:** the shown name and description and the English name match, so
   English searches work in `fi`/`sv`.
2. **Accent-insensitive search:** yes, both sides are folded (`paa` finds `pää`, `pää` finds
   `paa`).
