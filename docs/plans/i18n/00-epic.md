# Epic: Finnish and Swedish (i18n)

Branch: `epic/i18n` (from an up-to-date `master`) · Plans: `docs/plans/i18n/`

## Goal

Add Finnish (`fi`) and Swedish (`sv`) to the app, with English (`en`) as the default. Every
user-visible string is translated: nav, landing page, calculator names and descriptions, form
labels, placeholders, select options, report headers and messages, Info pages, validation messages,
toasts, modals, auth and premium texts, and metadata.

## Decisions

1. **Languages:** `en` (default), `fi`, `sv`.
2. **Locale preference:** stored like currency: in a client store, in `User.preferences` for
   signed-in users (synced by `updateUserPreferences`), and for guests in the browser. Because
   server components render text (see Inventory), guests need a **cookie**, not only localStorage
   (01).
3. **Nav:** must not get more crowded and must work at 320 px. Language goes into a tabbed
   "Preferences" modal that replaces the units modal; the currency button moves into it too (02).
4. **UI:** only existing components and patterns. A new i18n dependency is allowed only after
   approval of the recommendation in 01.

## Inventory (verified against the code)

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

A locale preference must touch: a new store (`hooks/useLocale.ts`), a guest cookie, the Prisma
`preferences` type, `userPreferencesSchema`, `updateUserPreferences` and its four callers (three
after 02 removes the currency button), both `UserPreferencesProvider` effects, the preferences
route, and the `auth.test.ts` fixture.

### Server vs client rendering

- **Server:** `app/layout.tsx` (`<html lang="en">` hardcoded, metadata), `app/page.tsx`,
  `components/Nav/index.tsx` (async; calls `getAuthSession()`, so pages are already rendered per
  request), `components/Footer.tsx/index.tsx`, every calculator `page.tsx` (static `metadata` from
  `getCalculatorWithPathname`) and `Info.tsx`, `app/thank-you/page.tsx`, API routes.
- **Client:** `CalculatorSearch.tsx`, every `Calculator.tsx` and `Report.tsx`, the rest of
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

- [ ] **01 Infrastructure** – `01-infrastructure.md` – `feature/i18n-infrastructure`
- [ ] **02 Preferences modal** – `02-preferences-modal.md` – `feature/i18n-preferences-modal`
- [ ] **03 Shared UI and nav** – `03-shared-ui-and-nav.md` – `feature/i18n-shared-ui`
- [ ] **04 Landing page and metadata** – `04-landing-and-metadata.md` –
      `feature/i18n-landing-and-metadata`
- [ ] **05 Finance calculators** – `05-finance.md` – `feature/i18n-finance`
- [ ] **06 Aviation calculators** – `06-aviation.md` – `feature/i18n-aviation`
- [ ] **07 Fitness calculators** – `07-fitness.md` – `feature/i18n-fitness`
- [ ] **08 Info pages** – `08-info-pages.md` – three PRs: `feature/i18n-info-finance`,
      `feature/i18n-info-aviation`, `feature/i18n-info-fitness`
- [ ] **09 Validation messages and toasts** – `09-validation-and-toasts.md` –
      `feature/i18n-validation-and-toasts`

Order: 01 → 02 → 03 → 04 → 05, 06, 07 (any order, independent) → 08 → 09. 01 must be first
(library, message files, locale preference). 02 needs the locale store. 03 translates the shared
components the calculator PRs use. 09 is last because it depends on open question 6 and changes
the schemas every calculator uses.

## Branching

- `epic/i18n` is created from an up-to-date `master`.
- Feature branches are created from an up-to-date epic branch and their PRs target the epic. CI
  (`.github/workflows/ci.yml`) runs on every PR: `npx prisma generate`, lint, typecheck, format
  check, tests.
- Keep the epic up to date with `master` when `master` changes (ask before merging or rebasing).
  New calculators merged into `master` during the epic need their strings added in the matching
  category PR or a follow-up.
- When all features are done, one final PR from `epic/i18n` into `master`.

## Definition of done

- [ ] 01–09 are merged into `epic/i18n`.
- [ ] `npm run lint`, `npm run typecheck`, `npm run format:check` and `npm test` pass on the epic,
      including the message completeness test (01).
- [ ] The epic's Vercel preview has been tested manually in `en`, `fi` and `sv`:
    - [ ] Nav at 320 px, 768 px and desktop; Preferences modal (both tabs, Save).
    - [ ] Guest: language survives reload and a new tab. Signed in: language syncs from
          `User.preferences` on another browser.
    - [ ] Landing page, search and category filter; every calculator form, report and Info page;
          validation messages; toasts; save, rename, import, delete; login and premium modals;
          thank-you page; page titles and descriptions.
    - [ ] No English left in `fi`/`sv` except proper names agreed in open question 4.
    - [ ] `en` looks exactly as before.
- [ ] The Swedish and Finnish translations are reviewed (open question 5).
- [ ] The epic is merged into `master`.

## Open questions

Not decided. Each lists options; **(recommended)** marks the plan's recommendation.

1. **Locale in URLs or cookie/preference only**
    - (a) Locale prefix (`/fi/...`, `/sv/...`): search engines can index each language and links
      share a language; every route moves under `app/[locale]/`, needs middleware and `hreflang`,
      and existing URLs change or redirect.
    - (b) Cookie and preference only, URLs unchanged **(recommended for the first version)**:
      simpler, no route move; only English is indexed and a shared link opens in the reader's own
      language.
2. **Number formatting per locale**
    - (a) Numbers stay as today in the first version (aviation/fitness `en-US`, finance by
      currency and browser locale) **(recommended)**: no formatter or test changes; unit inputs
      already accept a comma.
    - (b) `fi`/`sv` use decimal comma and space grouping everywhere: every `en-US` formatter takes
      the locale, ~170 formatter test values get locale variants, `type="number"` inputs behave as
      today, and validation messages show limits with a comma.
3. **Language on the first visit**
    - (a) Always English until the user picks a language **(recommended)**: no middleware.
    - (b) Detect from `Accept-Language` on the first request and set the cookie: needs a new
      `middleware.ts`; search engine crawlers still get English.
4. **Proper names and sources**
    - (a) Keep source titles (FAA/ICAO handbooks, Investopedia, Compendium) and formula names in
      English; translate the surrounding text and the activity labels in `fitnessActivities`,
      keeping Compendium codes **(recommended)**.
    - (b) Translate formula names and activity labels, keep only source titles in English.
    - (c) Keep everything named after a source in English, including activity labels.
5. **How translations are produced and reviewed**
    - (a) Drafts (machine or AI), reviewed by a native speaker per language before the epic merges;
      Swedish reviewer to be found **(recommended)**.
    - (b) A professional translator for Swedish, the owner for Finnish.
    - (c) Drafts only, fixed from user feedback.
    - Also: whether aviation terms follow official Finnish/Swedish aviation terminology (e.g.
      Traficom/Transportstyrelsen usage) and who checks it.
6. **Validation messages and API errors** (shared zod schemas)
    - (a) Schema factories take a translate function, like they take `units`
      (`create<X>FormDataSchema(units, t)`); the client passes its `t`, API routes build a `t` from
      the locale cookie **(recommended)**.
    - (b) Schemas emit message keys with parameters (e.g. `{ key, values }` encoded in the message);
      the client translates form errors and API errors in the toast.
    - (c) Translate on the client only; API errors stay English.
