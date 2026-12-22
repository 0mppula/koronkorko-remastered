# 01 Infrastructure

Branch: `feature/i18n-infrastructure` (from an up-to-date `epic/i18n`).

## Goal

Add the i18n library, the message files, the locale preference (cookie, hook, Prisma, schema,
sync) and the rendering setup, so later PRs only move strings into messages. After this PR the app
looks exactly as before in English; `fi` and `sv` contain only the keys added here.

## Decisions

- **Locales:** `locales = ['en', 'fi', 'sv'] as const`, `defaultLocale = 'en'`, `Locale` type, in
  `constants/data.ts` next to `themes` and `currencies`, with display names for the language
  select. Language names are shown in their own language (example: "Suomi", "Svenska"), not
  translated.
- **No locale in URLs** (Decided 1 in `00-epic.md`). Routes stay as they are.
- **Library:** next-intl 4.17.4, approved (Decided 8 in `00-epic.md`).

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

**Recommendation: next-intl** (approved). It is the only option with a documented App
Router setup without locale URLs, server and client APIs with the same message format, ICU plurals,
and `t.rich` for links in Info pages. Only next-intl's docs were opened for this plan; the other
rows are from general knowledge and should be checked if one of them is reconsidered.

Checked before installing: `npm view next-intl@4.17.4 peerDependencies` gives `next ^12.0.0 ||
^13.0.0 || ^14.0.0 || ^15.0.0 || ^16.0.0` and `react ^16.8.0 || ... || ^19.0.0`, so the current
major works with Next 14.1.4 and 4.17.4 is installed. Its dependencies also bring `@swc/core`,
`@parcel/watcher` and `@eloqnt/*` (message extractor, unused here). The docs page "App Router
without i18n routing" (opened) shows `await cookies()` (Next 15); in Next 14 `cookies()` is
synchronous.

## Message files

- `messages/<locale>/<namespace>.json`, e.g. `messages/en/common.json`, `messages/fi/common.json`.
  One file per namespace keeps PRs from conflicting in one huge file.
- Namespaces (added by the PR that needs them): `common` (buttons, toasts, shared words), `nav`,
  `preferences`, `landing`, `calculators` (names, descriptions, categories), `finance`, `aviation`,
  `fitness` (forms, reports, option lists), `infoFinance`, `infoAviation`, `infoFitness`,
  `validation`, `units`.
- `i18n/messages.ts`: `loadMessages(locale)` (not `getMessages`, which next-intl exports) imports
  the namespace files of a locale, one line per namespace, and exports the `Messages` type built
  from the `en` files. `i18n/request.ts` (next-intl `getRequestConfig`) reads the locale and
  returns `{ locale, messages }`.
- Keys are camelCase; calculator keys use the url without `-calculator`
  (`calculators.compoundInterest.name`). Option lists in `constants/data.ts` keep their `value`s
  and get labels from `<namespace>.options.<list>.<value>`.
- English messages are copied verbatim from the current code, so `en` renders exactly as today.
- Typed keys: `types/next-intl.d.ts` augments next-intl's `AppConfig` with `Locale` and `Messages`,
  so a missing `en` key is a type error and `useLocale()` returns `Locale`.

## Locale preference

Today currency and units live in localStorage and theme in `next-themes`' localStorage. The locale
is different: server components render text, and the server can't read localStorage, so a guest's
locale must be in a **cookie**.

- **Cookie:** `NEXT_LOCALE`, `Path=/`, `Max-Age` one year, `SameSite=Lax`. Written on the client
  (not `httpOnly`; it holds no secret) by `setLocaleCookie`; the string comes from the pure
  `buildLocaleCookie`. The server never trusts it: `parseLocale(value)` in `lib/locale.ts` returns
  a valid `Locale` or `defaultLocale`.
- **No store:** `hooks/useLanguage.ts` (`useLanguage()`, default export) returns `{ locale,
setLocale }`. `locale` is next-intl's `useLocale()`, which comes from the provider, so it is
  correct per request and matches the server HTML. `setLocale(locale)` writes the cookie and calls
  `router.refresh()`. A Zustand store was dropped: a module-level store is shared between requests
  on the server and rendering it would cause hydration mismatches. `components/providers/index.tsx`
  is unchanged.
- **Prisma:** `type preferences { theme String, currency String, locale String?, units
unitPreferences? }`. Optional, so existing users stay valid. Run `npx prisma generate`. No
  `db push` without asking.
- **Schema:** `userPreferencesSchema.locale`: `z.enum(locales, { errorMap: () => ({ message:
'Invalid language' }) })`.
- **Sync:** `updateUserPreferences` takes `locale`; every caller sends it (`ThemeToggler`,
  `UnitPreferencesModal`/Preferences modal, `UserPreferencesProvider`; `PreferredCurrencyToggler`
  until 02 removes it). `PUT /api/auth/preferences` stores it (still replaces the whole object; no
  code change, the schema does it).
- **`UserPreferencesProvider`:**
    - Effect 1 (fill missing preferences): a missing `locale` alone does not trigger a write, so
      existing users aren't all written on their next visit; the next preference save adds it.
      When it does write, it sends the stored locale if valid, otherwise the current one.
    - Effect 2 (apply stored preferences): if the stored locale is valid and differs from the
      current one, `setLocale(stored)` (cookie + `router.refresh()`) so server components
      re-render in that language.
- **Changing the language (02):** `setLocale` (cookie + refresh), then `updateUserPreferences` if
  signed in.

## Rendering

- `app/layout.tsx`: `RootLayout` is async, `const locale = await getLocale()`;
  `<html lang={locale}>`; children wrapped in `NextIntlClientProvider` without props (it inherits
  the locale and messages from `i18n/request.ts`). All messages go to the client for now; 08 must
  keep the `info*` namespaces (only server components use them) out of the provider.
- `metadata` objects become `generateMetadata` with `getTranslations` in 04 (layout and `page.tsx`
  files); the layout keeps its static English `metadata` in 01. `app/manifest.ts` is fetched
  without user cookies by browsers; it stays English (04 documents this).
- Reading the cookie makes pages dynamic; they already are, because `Nav/index.tsx` calls
  `getAuthSession()`.
- Client components switch language through `router.refresh()`, which refetches server components
  and the provider's messages.
- `lib/` code (formatters, `calculatorFns`) doesn't call next-intl; components pass translated
  labels in (03, 09).

## Files to create or change

1. `package.json`, `package-lock.json`: `next-intl` 4.17.4.
2. `next.config.mjs`: next-intl plugin (`createNextIntlPlugin()`, default path `./i18n/request.ts`).
3. `i18n/request.ts`, `i18n/messages.ts` + test, `messages/{en,fi,sv}/common.json` (first keys:
   `common.save`, `common.cancel`), `types/next-intl.d.ts`.
4. `constants/data.ts`: `locales`, `defaultLocale`, `Locale`, `localeNames` (display names).
5. `lib/locale.ts` + test: `LOCALE_COOKIE`, `isLocale`, `parseLocale`, `buildLocaleCookie` (pure,
   tested), `setLocaleCookie`.
6. `hooks/useLanguage.ts`.
7. `prisma/schema.prisma`, `schemas/index.ts` + test, `lib/queryFns/auth.ts` + test (fixture
   gets `locale`), `UserPreferencesProvider`, nav callers (`ThemeToggler`,
   `PreferredCurrencyToggler`, `UnitPreferencesModal`).
8. `app/layout.tsx`; `UnitPreferencesModal` Save button uses `common.save` (shows the client side
   works; `cancel` is used from 02/03).
9. `messages/messages.test.ts` (below).
10. `AGENTS.md`: Translations section (where messages live, `t` in server and client components,
    the completeness test, add keys in all three locales). `docs/plans/i18n/00-epic.md`: Decided
    section and checklist.

## Tests

- `messages/messages.test.ts` (Vitest, Node environment, reads the JSON files with `fs`):
    - one folder per locale and no other folders;
    - every namespace file exists for every locale;
    - every key in `en` exists in `fi` and `sv`, and no locale has keys `en` doesn't have;
    - every value is a string that isn't empty or whitespace only;
    - every value has the same ICU arguments as `en` (names in `{...}`, including inside
      plural/select branches, compared as sets) and the same rich-text tags (`<link>`, `</link>`).
      A small parser in the test reads the arguments and throws on unbalanced braces; it has its
      own test cases. Checked by hand: a broken `sv/common.json` fails all three checks.
- `i18n/messages.test.ts`: `loadMessages` returns every namespace file of each locale, so a new
  file can't be forgotten in `loadMessages`.
- `lib/locale.test.ts`: `isLocale` and `parseLocale` with `en`, `fi`, `sv`, `undefined`, `null`,
  `''`, `de`, `FI`, `' fi'`, `fi-FI`, a long string; exact cookie string per locale;
  `setLocaleCookie` writes it to a stubbed `document.cookie`.
- `schemas/index.test.ts`: `userPreferencesSchema` accepts each locale, rejects `de`, `FI`, `''`
  and a missing `locale` with "Invalid language" (every caller sends it; only the stored Prisma
  field is optional).
- `lib/queryFns/auth.test.ts`: sends `locale`.

## Acceptance criteria

- English pages look exactly as before; `<html lang>` follows the cookie.
- Setting the cookie to `fi` by hand renders the units modal's Save button as "Tallenna" after
  reload; an invalid cookie renders English.
- Signed in: a stored `locale` is applied on another browser. A user without a stored `locale` is
  not written on load; the next preference save adds it.
- Lint, typecheck, format check, tests and build pass.

## Open questions

None. The dependency is approved (Decided 8 in `00-epic.md`).
