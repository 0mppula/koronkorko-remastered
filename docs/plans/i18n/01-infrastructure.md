# 01 Infrastructure

Branch: `feature/i18n-infrastructure` (from an up-to-date `epic/i18n`).

## Goal

Add the i18n library, the message files, the locale preference (store, cookie, Prisma, schema,
sync) and the rendering setup, so later PRs only move strings into messages. After this PR the app
looks exactly as before in English; `fi` and `sv` contain only the keys added here.

## Decisions

- **Locales:** `locales = ['en', 'fi', 'sv'] as const`, `defaultLocale = 'en'`, `Locale` type, in
  `constants/data.ts` next to `themes` and `currencies`, with display names for the language
  select. Language names are shown in their own language (example: "Suomi", "Svenska"), not
  translated.
- **No locale in URLs** for now (open question 1 in `00-epic.md`). Routes stay as they are.
- **Library:** recommendation below; installing it needs approval.

## Library comparison (App Router, no locale URLs)

Needs: server components (`Info.tsx`, `page.tsx`, `Nav/index.tsx`, `Footer`), client components,
`generateMetadata`, plurals and interpolation, rich text with links in Info pages, a locale read
per request from a cookie, typed keys, works with Next 14.1.4.

| Option                                        | Server components                                                   | Client components                                | No-URL locale                                                              | Rich text / plurals                         | Notes                                                                                    |
| --------------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------ | -------------------------------------------------------------------------- | ------------------------------------------- | ---------------------------------------------------------------------------------------- |
| **next-intl**                                 | `getTranslations`, `getLocale`, works in `generateMetadata`         | `useTranslations` under `NextIntlClientProvider` | Documented "without i18n routing" setup: `getRequestConfig` reads a cookie | ICU (`{count, plural, ...}`), `t.rich` tags | One dependency plus a Next config plugin; typed keys via TypeScript augmentation         |
| react-i18next + i18next                       | Needs a separate i18next instance per request (no official RSC API) | Mature hooks                                     | Manual                                                                     | Plurals (own format), `Trans` component     | Two or more dependencies; App Router setup is hand-written                               |
| Lingui                                        | RSC support via setup per request                                   | Good                                             | Manual                                                                     | ICU, macros                                 | Needs an SWC plugin and an extract/compile step; message ids from source text            |
| next-international                            | Yes                                                                 | Yes                                              | Docs built around locale segments; no-URL setup not checked                | Plurals, no ICU                             | Smaller community; docs not opened for this plan                                         |
| Hand-written typed dictionary (no dependency) | Import the dictionary by locale                                     | Pass dictionary via context                      | Manual                                                                     | Write plurals and rich text by hand         | No dependency, but plurals, rich text and interpolation have to be built and tested here |

**Recommendation: next-intl** (pending approval). It is the only option with a documented App
Router setup without locale URLs, server and client APIs with the same message format, ICU plurals,
and `t.rich` for links in Info pages. Only next-intl's docs were opened for this plan; the other
rows are from general knowledge and should be checked if one of them is reconsidered.

Before installing: check the peer dependency range of the current `next-intl` major against
`next` 14.1.4. If the current major needs a newer Next, use the last major that supports 14 and note
the version here. The docs page "App Router without i18n routing" (opened) shows `await cookies()`
(Next 15); in Next 14 `cookies()` is synchronous.

## Message files

- `messages/<locale>/<namespace>.json`, e.g. `messages/en/common.json`, `messages/fi/common.json`.
  One file per namespace keeps PRs from conflicting in one huge file.
- Namespaces (added by the PR that needs them): `common` (buttons, toasts, shared words), `nav`,
  `preferences`, `landing`, `calculators` (names, descriptions, categories), `finance`, `aviation`,
  `fitness` (forms, reports, option lists), `infoFinance`, `infoAviation`, `infoFitness`,
  `validation`, `units`.
- `i18n/messages.ts`: `getMessages(locale)` imports and merges the namespace files of a locale.
  `i18n/request.ts` (next-intl `getRequestConfig`) reads the locale and returns `{ locale,
messages }`.
- Keys are camelCase; calculator keys use the url without `-calculator`
  (`calculators.compoundInterest.name`). Option lists in `constants/data.ts` keep their `value`s
  and get labels from `<namespace>.options.<list>.<value>`.
- English messages are copied verbatim from the current code, so `en` renders exactly as today.
- Typed keys: TypeScript augmentation with the `en` messages (per the installed version's docs), so
  a missing `en` key is a type error.

## Locale preference

Today currency and units live in localStorage and theme in `next-themes`' localStorage. The locale
is different: server components render text, and the server can't read localStorage, so a guest's
locale must be in a **cookie**.

- **Cookie:** `NEXT_LOCALE`, `path=/`, `max-age` one year, `SameSite=Lax`. Written on the client
  (not `httpOnly`; it holds no secret). The server never trusts it: `parseLocale(value)` in
  `lib/locale.ts` returns a valid `Locale` or `defaultLocale`.
- **Store:** `hooks/useLanguage.ts` (`useLanguageStore`; not `useLocale`, which clashes with
  next-intl), `create<LanguageStore>()((set) => ...)`, default-exported like the other stores. Not
  persisted to localStorage: the cookie is the persisted value. `setLocale(locale)` updates the
  store and writes the cookie. Initial value comes from the server locale (set once in
  `components/providers/index.tsx` from `getLocale()` passed by the layout).
- **Prisma:** `type preferences { theme String, currency String, locale String?, units
unitPreferences? }`. Optional, so existing users stay valid. Run `npx prisma generate`. No
  `db push` without asking.
- **Schema:** `userPreferencesSchema.locale`: `z.enum(locales, { errorMap: () => ({ message:
'Invalid language' }) })`.
- **Sync:** `updateUserPreferences` takes `locale`; every caller sends it (`ThemeToggler`,
  `UnitPreferencesModal`/Preferences modal, `UserPreferencesProvider`; `PreferredCurrencyToggler`
  until 02 removes it). `PUT /api/auth/preferences` stores it (still replaces the whole object).
- **`UserPreferencesProvider`:**
    - Effect 1 (fill missing preferences): a missing `locale` alone does not trigger a write, so
      existing users aren't all written on their next visit; the next preference save adds it.
      When it does write, it sends the stored locale if valid, otherwise the current one.
    - Effect 2 (apply stored preferences): if the stored locale is valid and differs from the
      current one, `setLocale(stored)` (store + cookie) and `router.refresh()` so server components
      re-render in that language.
- **Changing the language (02):** `setLocale`, then `updateUserPreferences` if signed in, then
  `router.refresh()`.

## Rendering

- `app/layout.tsx`: `const locale = getLocale()`; `<html lang={locale}>`; wrap children in
  `NextIntlClientProvider` with only the client namespaces (not `info*`, which only server
  components use) to keep the client payload small.
- `metadata` objects become `generateMetadata` with `getTranslations` (layout in 01; `page.tsx`
  files in 04). `app/manifest.ts` is fetched without user cookies by browsers; it stays English
  (04 documents this).
- Reading the cookie makes pages dynamic; they already are, because `Nav/index.tsx` calls
  `getAuthSession()`.
- Client components switch language through `router.refresh()`, which refetches server components
  and the provider's messages.
- `lib/` code (formatters, `calculatorFns`) doesn't call next-intl; components pass translated
  labels in (03, 09).

## Files to create or change

1. `package.json`: `next-intl` (after approval).
2. `next.config.mjs`: next-intl plugin.
3. `i18n/request.ts`, `i18n/messages.ts`, `messages/{en,fi,sv}/common.json` (first keys:
   `common.save`, `common.cancel`, used by 02).
4. `constants/data.ts`: `locales`, `defaultLocale`, `Locale`, language display names.
5. `lib/locale.ts` + test: `parseLocale`, `LOCALE_COOKIE`, `setLocaleCookie` (cookie string
   built in a pure function that is tested).
6. `hooks/useLanguage.ts`.
7. `prisma/schema.prisma`, `schemas/index.ts` + test, `lib/queryFns/auth.ts` + test (fixture
   gets `locale`), `app/api/auth/preferences/route.ts`, `UserPreferencesProvider`, nav callers.
8. `app/layout.tsx`, `components/providers/index.tsx`.
9. `messages/messages.test.ts` (below).
10. `AGENTS.md`: i18n section (where messages live, `t` in server and client components, the
    completeness test, add keys in all three locales). `docs/plans/i18n/00-epic.md` checklist.

## Tests

- `messages/messages.test.ts` (Vitest, Node environment, imports the JSON files):
    - every namespace file exists for every locale;
    - every key in `en` exists in `fi` and `sv`, and no locale has keys `en` doesn't have;
    - no value is empty or whitespace only;
    - every value has the same ICU arguments as `en` (names in `{...}`, compared as sets) and the
      same rich-text tags (`<link>...</link>`).
- `lib/locale.test.ts`: `parseLocale` with `en`, `fi`, `sv`, `undefined`, `''`, `de`, `FI`, a long
  string; cookie string.
- `schemas/index.test.ts`: `userPreferencesSchema` accepts each locale, rejects others and a
  missing `locale` with "Invalid language" (every caller sends it; only the stored Prisma field is
  optional).
- `lib/queryFns/auth.test.ts`: sends `locale`.

## Acceptance criteria

- English pages look exactly as before; `<html lang>` follows the cookie.
- Setting the cookie to `fi` by hand renders the (few) translated keys in Finnish after reload;
  an invalid cookie renders English.
- Signed in: a stored `locale` is applied on another browser.
- Lint, typecheck, format check and tests pass.

## Open questions

None beyond the epic's (`00-epic.md`), apart from approving the dependency.
