# Epic: Languages (i18n)

Plans: `docs/plans/i18n/` · [Roadmap](../00-roadmap.md) · First wave (01–09, Finnish and Swedish):
branch `epic/i18n`, merged into `master` in December 2026. Second wave (10–16): see below.

## Second wave: addresses per language, Spanish, Chinese and Arabic

**Goal:** every language can be found by search engines and shared as a link, and the app also
speaks Spanish, Chinese and Arabic.

Decided by the owner on 2026-12-27. These points replace Decided 1, 3 and 5 below:

- **The language goes into the address** (`/fi/…`, `/sv/…`). English keeps its addresses without a
  prefix. This comes first, because until then only English can be found.
- **A language model translates the new languages, and nobody reviews them by hand.** Quality comes
  from the process of 12: a glossary first, one agent that translates, a second agent that checks
  without seeing the first one's reasoning, and tests that compare numbers, units and formulas with
  English in every text. 12 also closed the open terms in Finnish and Swedish and replaced the
  reviews that "Definition of done" had listed.
- **Arabic comes last**, because the layout has to work from right to left first (15).

Variants: Simplified Chinese (`zh`), neutral Spanish with "tú" (`es`), Modern Standard Arabic with
the digits 0–9 (`ar`).

- [x] **[10 Search basics](10-search-basics.md)** (M)
- [x] **[11 Language in the address](11-language-urls.md)** (L)
- [x] **[12 Translation checks](12-translation-checks.md)** (M)
- [ ] **[13 Spanish](13-spanish.md)** (L)
- [ ] **[14 Chinese](14-chinese.md)** (L)
- [ ] **[15 Right-to-left layout](15-right-to-left-layout.md)** (L)
- [ ] **[16 Arabic](16-arabic.md)** (L)

Order: 10 → 11 → 12 → 13 and 14 side by side → 15 → 16. While 13, 14 or 16 is open, no other branch
should add texts.

The rest of this file describes the first wave.

## Goal

Add Finnish (`fi`) and Swedish (`sv`) to the app, with English (`en`) as the default. Every
user-visible string is translated: nav, landing page, calculator names and descriptions, form
labels, placeholders, select options, report headers and messages, Info pages, validation messages,
toasts, modals, auth and premium texts, and metadata.

## Decisions

1. **Languages:** `en` (default), `fi`, `sv`.
2. **Locale preference:** in the `NEXT_LOCALE` cookie, which server components read, and in
   `User.preferences.locale` for signed-in users (synced by `updateUserPreferences`). Client
   components get the locale from next-intl through `useLanguage`, not from a Zustand store (01).
3. **Nav:** must not get more crowded and must work at 320 px. Language goes into a tabbed
   "Preferences" modal that replaces the units modal; the currency button moves into it too (02).
4. **UI:** only existing components and patterns. The only new dependency is next-intl (Decided 8).

## Inventory (before 01)

The code as it was when the epic was planned. Current conventions are in `AGENTS.md`
(Translations).

### Where user-visible strings live

Rough counts of distinct strings; the unique total is roughly 1,200–1,500.

| Area                                                                                                      | Rough count                                      | Rendered on                                    |
| --------------------------------------------------------------------------------------------------------- | ------------------------------------------------ | ---------------------------------------------- |
| `constants/calculators.ts`: names, descriptions, category labels                                          | 28 + 28 + 3                                      | both (server pages, client search)             |
| `constants/data.ts`: `calculatorDisclaimers`                                                              | 3                                                | both (Info server, Report client)              |
| `constants/data.ts`: `currencies` (`name`, `pluralName`)                                                  | 10                                               | client                                         |
| `constants/data.ts`: option lists (`durationMultipliers` … `runningPaceSolveForOptions`)                  | 12 lists, ~35 labels                             | client                                         |
| `constants/data.ts`: `fitnessActivities`                                                                  | 15                                               | client (Select), server (calories burned Info) |
| `constants/data.ts`: `featuredApps`, `footerLinks`, `footerSocialMedia`, `plans`                          | ~50                                              | server (footer), client (premium modal)        |
| `lib/units.ts`: quantity labels, unit labels                                                              | 11 + ~28                                         | client                                         |
| `lib/utils.ts`: words in formatters (`h`, `min`, `s`, `bpm`, `kcal`, frequency labels)                    | ~15                                              | client                                         |
| `schemas/index.ts`: validation messages (many with formatted limits)                                      | ~50+                                             | client (forms) and server (API routes)         |
| `app/api/**/route.ts`: `"Not Authorized"`, free-plan limit message, `"Something went wrong"`              | 3 distinct (+ first zod issue)                   | server (JSON), shown in client toasts          |
| Toasts: `hooks/useCalculationMutations.ts`, `hooks/useCalculator.ts`, preference, login and export errors | ~25                                              | client                                         |
| `components/Nav/*`, `components/Modals/*`                                                                 | ~40                                              | `Nav/index.tsx` server, rest client            |
| `components/Form/*`, `components/Report/*`                                                                | ~25                                              | client                                         |
| `components/Footer.tsx/*` (folder)                                                                        | ~10 + `footerLinks` data                         | server                                         |
| `app/page.tsx`, `app/CalculatorSearch.tsx`, `app/thank-you`, `app/auth/callback`                          | ~20                                              | `page.tsx`/`thank-you` server, search client   |
| Metadata: `app/layout.tsx`, `app/manifest.ts`, every calculator `page.tsx`                                | 2 + 2 + 28 × 2 (from `constants/calculators.ts`) | server                                         |
| Per calculator `Calculator.tsx` (labels, placeholders, tooltips)                                          | ~15–20 each, 28 calculators                      | client                                         |
| Per calculator `Report.tsx` (headers, "not calculated" messages, conditional labels)                      | ~15–25 each                                      | client                                         |
| Per calculator `Info.tsx` (headings, paragraphs, lists, source titles)                                    | 40–110 lines each                                | server                                         |

Calculators: 28 (12 finance, 12 aviation, 4 fitness), counted from `category:` in
`constants/calculators.ts`.

Patterns that affect translation:

- **Interpolation:** validation messages embed formatted limits in the user's unit
  (`"Wind speed cannot be greater than 200.00 kt"`, built by `createUnitLimits` and
  `unitNumberFieldSchema` with `formatUnitValue`); `"Saves left {n}"` in `SaveCalculationModal`;
  metadata titles `` `${calculator.name} - ${appName}` ``.
- **Conditional labels:** headwind/tailwind, deposits/withdrawals, gust headwind/tailwind in
  reports; need separate keys, not string concatenation.
- **Plurals:** `currencies[].pluralName`; counts in the save modal.
- **Proper names:** `KoronKorko`, author name, FAA/ICAO handbook titles, Compendium activity names
  and codes, Investopedia and other source titles in `Info.tsx` and `ReportSource`.

### How preferences flow today

- **Stores (client):** `hooks/useCurrency.ts` (Zustand `persist`, localStorage key `currency`),
  `hooks/useUnits.ts` (`persist`, key `units`, `merge` fills new quantities with defaults). Theme
  is `next-themes` (`components/providers/index.tsx`: `attribute="class"`, `defaultTheme="system"`,
  localStorage key `theme`).
- **Cookies:** none. No `cookies()` from `next/headers`, no `document.cookie`, no `middleware.ts`.
- **Prisma:** `type preferences { theme String, currency String, units unitPreferences? }` on
  `User`.
- **Schema:** `userPreferencesSchema` (`theme` enum, `currency` enum, `units:
unitPreferencesSchema`) in `schemas/index.ts`.
- **API:** `PUT /api/auth/preferences` (`app/api/auth/preferences/route.ts`) replaces the whole
  `preferences` object.
- **Sync:** `updateUserPreferences` (`lib/queryFns/auth.ts`) takes `{ sessionStatus, theme,
currency, units }`. Callers that send the whole object: `ThemeToggler`,
  `PreferredCurrencyToggler`, `UnitPreferencesModal`, `UserPreferencesProvider`.
- **`UserPreferencesProvider`:** effect 1 writes defaults when `theme`, `currency` or `units` is
  missing; effect 2 applies valid stored values to the stores and `next-themes`.
- **Tests:** `lib/queryFns/auth.test.ts` (fixture with all preferences).

A locale preference must touch: a locale hook (`hooks/useLanguage.ts`), a guest cookie, the Prisma
`preferences` type, `userPreferencesSchema`, `updateUserPreferences` and its four callers (three
after 02 removes the currency button), both `UserPreferencesProvider` effects, the preferences
route, and the `auth.test.ts` fixture.

### Server vs client rendering

- **Server:** `app/layout.tsx` (`<html lang="en">` hardcoded, metadata), `app/page.tsx`,
  `components/Nav/index.tsx` (async; calls `getAuthSession()`, so pages are already rendered per
  request), `components/Footer.tsx/index.tsx`, every calculator `page.tsx` (static `metadata` from
  `getCalculatorWithPathname`), `app/thank-you/page.tsx`, API routes.
- **Client:** `CalculatorSearch.tsx`, every `Calculator.tsx` and `Report.tsx`, every `Info.tsx`
  (no `'use client'`, but imported by its `Calculator.tsx`; found in 03; on the server again since
  08, passed from `page.tsx` to `Calculator` as `children`), the rest of
  `components/Nav/*`, `components/Modals/*`, `components/Form/*`, toasts.
- **Validation messages** come from the shared zod schemas in `schemas/index.ts`. The client uses
  `create<X>FormDataSchema(units)`; API routes parse bodies with `<x>FormDataSchema` (built with
  `BASE_UNITS`) and return `{ error: error.issues[0].message }` with status 400.
  `useCalculationMutations` shows `err.response.data.error` (or a fallback) in a toast. Only a few
  enums use a zod `errorMap`.

### Number and date formatting today

- `formatCurrency` (`lib/utils.ts`): locale from the **currency** (`getCurrencyLocale`; `eur` →
  `fi-FI`, so euros already show a decimal comma; others `en-US`).
- `formatNumber`, `formatPercentage`: browser locale (`undefined`).
- Aviation and fitness: fixed `en-US` (`formatBaseValue`, `formatUnitValue`, `formatDegrees`,
  `formatCalories`, `formatHeartRate`, ...). Durations are English text (`"1 h 30 min"`,
  `"5 min 30 s"`).
- Dates: none shown to users; `date-fns` `format` only names the compound interest `.xlsx` file.
- **Decimal input parsing:** unit inputs (`NumberInputWithIcon iconType="unit"`,
  `HoursMinutesInput`) are `type="text"` with a decimal keypad and replace `,` with `.`. Currency
  and percentage inputs and a few plain `Input`s are `type="number"` (the browser shows a locale
  comma, e.g. in Finnish Chrome, even with `lang="en"`). Schemas use `z.coerce.number`.
- **Tests asserting English text:** `schemas/index.test.ts` ~200 messages, `lib/utils.test.ts` ~70
  formatted values, `lib/units.test.ts` ~100 formatted values.

## Feature order and status

Each feature has its own plan file. Update this checklist in the feature's PR.

- [x] **01 Infrastructure** – `01-infrastructure.md` – `feature/i18n-infrastructure`
- [x] **02 Preferences modal** – `02-preferences-modal.md` – `feature/preferences-modal`
- [x] **03 Shared UI and nav** – `03-shared-ui-and-nav.md` – `feature/i18n-shared-ui`
- [x] **04 Landing page and metadata** – `04-landing-and-metadata.md` –
      `feature/i18n-landing-metadata`
- [x] **05 Finance calculators** – `05-finance.md` – `feature/i18n-finance`
- [x] **06 Aviation calculators** – `06-aviation.md` – `feature/i18n-aviation`
- [x] **07 Fitness calculators** – `07-fitness.md` – `feature/i18n-fitness`
- [x] **08 Info pages** – `08-info-pages.md` – three PRs: `feature/i18n-info-finance`,
      `feature/i18n-info-aviation`, `feature/i18n-info-fitness`
- [x] **09 Validation messages and toasts** – `09-validation-and-toasts.md` –
      `feature/i18n-validation`

Order: 01 → 02 → 03 → 04 → 05, 06, 07 (any order, independent) → 08 → 09. 01 must be first
(library, message files, locale preference). 02 needs the locale preference (`useLanguage`). 03
translates the shared components the calculator PRs use. 09 is last because it changes the schemas
every calculator uses (Decided 6).

## Branching

- `epic/i18n` is created from an up-to-date `master`.
- Feature branches are created from an up-to-date epic branch and their PRs target the epic. CI
  (`.github/workflows/ci.yml`) runs on every PR: `npx prisma generate`, lint, typecheck, format
  check, tests.
- Keep the epic up to date with `master` when `master` changes (ask before merging or rebasing).
  New calculators merged into `master` during the epic need their strings added in the matching
  category PR or a follow-up.
- When all features are done, one final PR from `epic/i18n` into `master`.
- The aviation PR (#48) and the fitness Info PR (#52) were merged into `master` by mistake, and
  `master` was merged back into the epic, so `master` already has 01–08; the final epic PR brings
  09 and the docs review.

## Definition of done

- [x] 01–09 are merged into `epic/i18n`.
- [x] `npm run lint`, `npm run typecheck`, `npm run format:check` and `npm test` pass on the epic,
      including the message completeness test (01).
- [ ] The epic's Vercel preview has been tested manually in `en`, `fi` and `sv`:
    - [ ] Nav at 320 px, 768 px and desktop; Preferences modal (both tabs, Save).
    - [ ] Guest: language survives reload and a new tab. Signed in: language syncs from
          `User.preferences` on another browser.
    - [ ] Landing page, search and category filter; every calculator form, report and Info page;
          validation messages; toasts; save, rename, import, delete; login and premium modals;
          thank-you page; page titles and descriptions.
    - [ ] No English left in `fi`/`sv` except the proper names in Decided 4.
    - [ ] `en` looks exactly as before.
- [x] Finnish and Swedish went through the checks of [12](12-translation-checks.md): glossary, a
      second agent, tests. They replace the reviews of Decided 5.
- [x] The epic is merged into `master` (58419d6).

## Decided

The former open questions, decided before 01. Items 1–6 keep their old numbers; other plans refer
to them as "Decided N".

1. (Replaced by the second wave.) **No locale in URLs:** cookie (`NEXT_LOCALE`) for guests + `User.preferences.locale` for
   signed-in users. Routes stay as they are; only English is indexed and a shared link opens in the
   reader's own language.
2. **Number formatting stays as today in the first version:** aviation/fitness fixed `en-US`,
   money by currency, other finance numbers and percentages in the browser locale; no formatter or
   test changes. Unit inputs already accept a comma.
3. (Replaced by the second wave.) **First visit is always English:** no `Accept-Language` detection and no `middleware.ts`
   (next-intl without i18n routing doesn't need one).
4. **Proper names:** translate the activity names (`fitness.options.fitnessActivities`; Compendium
   codes, numbers and units stay); source titles (FAA/ICAO handbooks, Investopedia, Compendium) and
   formula names (Epley, Brzycki, Tanaka, Karvonen) stay as they are.
5. (Replaced by the second wave.) **Review:** Finnish is reviewed by the owner; Swedish needs a native review before the epic
   merges into `master`. Aviation terminology (abbreviations untranslated, official
   Traficom/Transportstyrelsen terms preferred) was decided in `06-aviation.md`.
6. **Validation messages:** schemas take a translate function (`create<X>FormDataSchema(units, t)`);
   the client passes its `t`, the API builds one from the locale cookie (`getValidationTranslator`
   in `i18n/server.ts`). Generic predicates are templates with an invariant `{field}` slot;
   everything else is a whole sentence (09, Decided 1).
7. **Preferences modal (02):** an error in the hidden tab switches to that tab.
8. **Library:** next-intl **4.17.4**, used without i18n routing. Peer dependencies (`npm view
next-intl@4.17.4 peerDependencies`): `next ^12.0.0 || ^13.0.0 || ^14.0.0 || ^15.0.0 || ^16.0.0`,
   `react ^16.8.0 || ^17.0.0 || ^18.0.0 || >=19.0.0-rc <19.0.0 || ^19.0.0`, so Next 14.1.4 stays.
   It also installs `@swc/core`, `@parcel/watcher` and `@eloqnt/*` for its message extractor, which
   this app doesn't use.
