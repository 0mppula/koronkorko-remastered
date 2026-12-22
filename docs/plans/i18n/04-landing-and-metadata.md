# 04 Landing Page and Metadata

Branch: `feature/i18n-landing-and-metadata` (from an up-to-date `epic/i18n`, after 03).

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
| `app/thank-you/page.tsx`                                                  | "Thank You", congratulations text, "Calculators"                                                    | server                          | `landing`     |
| `app/manifest.ts`                                                         | description                                                                                         | server, fetched without cookies | —             |

## Approach

- Calculator keys from the url without `-calculator` (`calculators.compoundInterest.name`,
  `.description`). `constants/calculators.ts` keeps `url` and `category`; `getCalculatorWithPathname`
  keeps returning the entry, and a helper builds the translated `{ name, description }` from `t`.
- Every `page.tsx` replaces `export const metadata` with `generateMetadata` using
  `getTranslations`; the H1 uses the same key. This touches all 28 `page.tsx` files (same small
  change each).
- `app/layout.tsx` (async since 01, static English `metadata` left for this PR) gets
  `generateMetadata` too, with `landing` keys for "Home - KoronKorko" and the site description.
- **Search:** `filterCalculators(list, query, category)` already takes a list; the landing page
  passes the translated list, so search and highlighting (`splitHighlight`) work on the shown
  language. `lib/filterCalculators.test.ts` keeps its English cases and adds one with a translated
  list (example Finnish name, marked as example) and one with `ä`/`å` in the query.
- Search matches only the current language (searching an English name in `fi` finds nothing);
  listed as an open question.
- `app/manifest.ts` stays English: browsers fetch the manifest without the user's preference.
  Document this in the file with a one-line comment.

## Files to create or change

1. `constants/calculators.ts`, `lib/utils.ts` (`getCalculatorWithPathname` stays; translation
   helper), 28 calculator `page.tsx` files.
2. `app/page.tsx`, `app/CalculatorSearch.tsx`, `app/layout.tsx`, `app/auth/callback/page.tsx`,
   `app/thank-you/page.tsx`, `app/manifest.ts` (comment only).
3. `lib/filterCalculators.test.ts`.
4. `messages/{en,fi,sv}/{calculators,landing}.json`.
5. `docs/plans/i18n/00-epic.md` checklist.

## Completeness check

- `messages/messages.test.ts` passes.
- `calculators` namespace has exactly one `name` and `description` per entry in
  `constants/calculators.ts`: a test iterates the list and checks both keys exist in `en`.
- Search the touched files for leftover literal text (patterns in 03).
- Manual check in `fi` and `sv`: landing page, search with and without results, category filter,
  browser tab titles on the landing page and three calculators, thank-you page.

## Acceptance criteria

- Landing page, search, filter and every page title and description follow the selected language;
  `en` unchanged.
- Lint, typecheck, format check and tests pass.

## Open questions

1. **Search across languages:** match only the shown language (**recommended**, simplest), or also
   match English names so English searches work in `fi`/`sv`.
2. **Accent-insensitive search** (`a` matching `ä`): no (**recommended** for the first version), or
   normalize both sides.
