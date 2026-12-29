# AGENTS.md

## Project

KoronKorko is a full-stack web app (www.koronkorko.com) with finance, aviation, fitness
and everyday calculators.
Finance (12): compound interest, annualized return/CAGR, present value, investment time,
break-even point, markup, event probability, P/E ratio, dollar cost average, enterprise value,
liquidation price, dividend yield. Aviation, fitness and everyday calculators are listed in
`constants/calculators.ts` (`category: 'aviation'`, `'fitness'`, `'everyday'`). Anyone can use them; signed-in users can save, rename, update, import and delete
calculations. Free-plan users are limited to `FREE_PLAN_CALCULATION_LIMIT` saves per calculator;
premium is bought via Stripe. Currency and unit preferences (speed, altitude, temperature,
pressure, fuel, distance, vertical speed, weight, arm, running distance, pace; `unitQuantities` in `lib/units.ts`) are kept
in persisted Zustand stores (localStorage) and synced to `User.preferences` for signed-in users.
The language (`en`, `fi`, `sv`, `es`, `zh`) is part of the address (`/fi/…`, `/zh/…`, English without a prefix).
The language someone chose is kept in the `NEXT_LOCALE` cookie and synced the same way.

## Stack

- Next.js 16 (App Router), React 19, TypeScript (strict)
- Prisma 5 with MongoDB; NextAuth v4 (GitHub + Google, JWT sessions) with `@auth/prisma-adapter`
- Tailwind CSS + shadcn/ui (Radix, `components.json`), lucide-react / react-icons, next-themes
- TanStack Query v5 + axios (server state), Zustand (client state)
- react-hook-form + zod; sonner (toasts)
- next-intl 4 with i18n routing (locale in the address, `proxy.ts`)
- Stripe (payment links + `app/api/webhooks/stripe` webhook); `@vercel/analytics`
- recharts, json-as-xlsx and date-fns (only in the compound interest breakdown)

## Commands

- Install `npm install` · Dev `npm run dev` · Build `npm run build` (runs `prisma generate` first)
- Lint `npm run lint` (ESLint 9; `eslint.config.mjs` takes `eslint-config-next/core-web-vitals`
  without the React Compiler rules) · Typecheck `npm run typecheck` (runs `next typegen` first)
- Format `npm run format` · Check formatting `npm run format:check` (Prettier)
- Prisma client `npx prisma generate` · Schema sync (no migrations) `npx prisma db push`
- Test `npm test` (Vitest, single run) · Watch `npm run test:watch`

## Structure

- `app/[locale]/` – every page and the layout. Files and API routes stay in `app/`
- `app/[locale]/(calculators)/(<category>)/<name>-calculator/` – one route per calculator
- `app/[locale]/[...rest]/`, `app/[locale]/not-found.tsx` – the 404 page
- `proxy.ts` – sends an address without a language to the language the visitor chose
- `app/api/[calculations]/` – calculation CRUD for every calculator; `app/api/auth/` – user,
  preferences, subscription
- `app/api/account/`, `app/api/consents/` – what is stored about the user (summary, download,
  deletion) and their consents
- `app/[locale]/account/` – the account page: download, consents, deleting the account (texts in `account`)
- `app/[locale]/privacy/` – the privacy page: what the app stores about people (texts in `infoPrivacy`)
- `app/sitemap.ts`, `app/robots.ts`, `app/opengraph-image.tsx` – for search engines and shared links
- `app/actions/` – `auth.ts` (`authOptions`, `getAuthSession`)
- `components/` – shared components by area (`Form/`, `Report/`, `Modals/`, `Nav/`, `providers/`);
  shadcn/ui in `components/ui/`. `Nav/HomeLink.tsx` (every link to `/` in the nav; it also scrolls up
  on the front page), `Nav/PreferencesModal.tsx` (Preferences button + modal: language,
  currency and theme in the General tab, units in the Units tab),
  `Modals/ConsentModal.tsx` (rendered once in `app/[locale]/layout.tsx`, opened with
  `useConsentModal`),
  `Report/CalculatorDisclaimer.tsx`, `Report/ReportRows.tsx` (shows a `ReportRow[]`),
  `Report/ReportValue.tsx` (a value that keeps its own direction), `Report/Formula.tsx` (a formula in
  an Info page), `providers/DirectionProvider.tsx` (the text direction for Radix),
  `Form/HoursMinutesInput.tsx` (durations)
- `constants/` – `api.ts` (API URLs, query keys; by id: `getCalculationsApiUrl`,
  `getCalculationsQueryKey`), `calculators.ts` (ids, urls, categories; names in messages),
  `defaultInputs.ts` (default inputs of the calculators with several questions),
  `data.ts` (`localeDirections`, `siteUrl`, `company`, `contactEmail`, `privacyUpdatedAt`,
  currencies, limits, option values for selects and radio groups such as `windTypes`,
  `descentSolveForOptions`; labels in messages),
  `consent.ts` (kinds of consent, `CONSENT_TEXT_VERSION`), `account.ts`
- `hooks/` – `useCalculator`, `useCalculationMutations`, Zustand stores (`useUnits` for unit preferences), `useLanguage` (locale), misc hooks
- `lib/` – `calculatorFns/<area>.ts`, `reportRows/<area>.ts` (reports as rows), `utils.ts` (formatting, `cn`,
  `getTextDirection`), `units.ts` (unit definitions,
  conversions, unit/angle/temperature-difference formatting), `filterCalculators.ts` (landing
  page search and category filter), `locale.ts` (locale cookie, `parseLocale`,
  `getLocalizedPath`, `getChosenPath`), `theme.ts` (`parseTheme`), `pageMetadata.ts`
  (`createPageMetadata`, `indexedPaths`, `getLanguageUrls`), `paymentLinks.ts`
  (`createPaymentUrl`), `savedInputs.ts` (`withMissingInputs`, `getMissingDefaults`: saved values
  for the form), `db.ts`, `stripe.ts`, `queryFns/`,
  `api/` (`handleRequest`, `fitsWithinLimit`; for route handlers), `calculations/` (the save API:
  `registry.ts` has the store and schema of each calculator, `stores.ts` the queries,
  `handlers.ts` the requests), `account.ts` (summary, download and deletion of an account),
  `consent.ts` (`hasConsent`, `consentRequiredResponse`, giving and withdrawing), `memoryDb.ts`
  (Prisma in memory, only for tests), `messageChecks.ts` (compares a translation with the English
  text, only for tests)
- `i18n/` – `routing.ts` (next-intl routing), `navigation.ts` (`Link`, `useRouter`, `usePathname`,
  `redirect`, `getPathname`), `request.ts` (next-intl request config: locale from the address), `server.ts`
  (`getRequestLocale`, `getValidationTranslator` for route handlers), `messages.ts`
  (`loadMessages`, `Messages` type, `getClientMessages`) · `messages/<locale>/<namespace>.json` – translations
- `schemas/` – zod schemas: `finance.ts`, `aviation.ts`, `fitness.ts`, `everyday.ts`, `account.ts`,
  `preferences.ts`, `shared.ts` (field helpers, the calculation name) · `types/calculations.ts` – form/report/calculation types ·
  `types/report.ts` – `ReportRow`, `ReportTable`
- `prisma/schema.prisma` · `public/assets/images/` · `docs/plans/` (plan files; `00-roadmap.md`
  has the order, `platform/00-epic.md` the design shared by all areas; one folder per area, whose
  `00-epic.md` tracks status) · `docs/translating.md` (how texts are translated
  and checked) · `docs/glossary/` (the words of each language)

## Environment (names only)

`DATABASE_URL`, `NEXTAUTH_SECRET`, `GITHUB_ID`, `GITHUB_SECRET`, `GOOGLE_CLIENT_ID`,
`GOOGLE_CLIENT_SECRET`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`,
`STRIPE_{WEEKLY,MONTHLY,YEARLY}_PREMIUM_PRICE_ID`, `NEXT_PUBLIC_STRIPE_{WEEKLY,MONTHLY,YEARLY}_PREMIUM_LINK`,
`NEXT_PUBLIC_STRIPE_CUSTOMER_PORTAL_URL`. `NEXTAUTH_URL` is read automatically by NextAuth:
`http://localhost:3000` for local development. Never set it on Vercel: it would replace the real
address and break signing in.

## Adding a calculator (mirror `dividend-yield-calculator`)

Workflow (plans, prompts, review, PR): `docs/adding-a-calculator.md`; new plans start from `docs/plans/_template.md`.

New calculators share one collection (the Prisma model `Calculation`, `sharedEntry`) and show their
report as rows. The 28 older ones keep a Prisma model of their own (`modelEntry`), constants in
`constants/api.ts` and reports written with `ReportGroup`: mirror their form and pages, not these
parts. The first one built the new way is `percentage-calculator`: mirror it for the registry entry,
the rows and the API address. A new calculator adds no Prisma model, route file or API constant.

1. `schemas/<category>.ts`: `create<X>FormDataSchema(t)` (use helpers from `schemas/shared.ts` like
   `positiveNumberFieldSchema(t, field)`).
   Every number, text and list has a maximum, and selects accept only listed values.
   `t` is a `ValidationTranslator`; field names go in `validation.<id>.fields` and custom
   messages in `validation.<id>` of `messages/<locale>/validation.json` (see Translations).
2. `types/calculations.ts`: `I<X>FormData = z.infer<ReturnType<typeof create<X>FormDataSchema>>`,
   `<X>ReportProps`, `<X>Calculation = SavedCalculation<I<X>FormData>` (`CalculationType` covers it
   already). A helper that the schema's `.transform` calls takes its types from the option list, not
   from `I<X>FormData`: that type comes from the schema and would refer to itself.
3. `lib/calculatorFns/<category>.ts`: `calculate<X>(formData): <X>ReportProps`.
4. `lib/calculatorFns/<category>.test.ts`: add a `describe` block with normal and edge cases. Expected values
   must come from standard formulas or worked examples, not from running the code.
5. `schemas/<category>.test.ts`: add a `describe` block for `<x>FormDataSchema` (valid input, missing,
   negative and out-of-range values, coercion, and `BUG:` cases for inputs with no valid result).
   The top of the file builds every schema with the English `t` of `schemas/testHelpers.ts`
   (`const <x>FormDataSchema = schemas.create<X>FormDataSchema(t)`; unit schemas get a wrapper
   `const create<X>FormDataSchema = (units: UnitPreferences) => schemas.create<X>FormDataSchema(units, t)`);
   add yours there.
6. `constants/calculators.ts`: `{ id, url, category }` (drives home page sections, search,
   metadata); `id` is the url without `-calculator` in camelCase. The name and description go in
   `messages/<locale>/calculators.json` under `<id>` (`name`, `description`) in every language.
   Add the calculator to its section in `README.md` and update the counts in "What is KoronKorko?".
7. `lib/calculations/registry.ts`: one entry,
   `<id>: sharedEntry('<id>', parseWith(create<X>FormDataSchema))`. With it,
   `app/api/[calculations]/` saves, lists, changes and deletes the calculations. A missing entry is
   a type error. Health-related values need a third argument, `{ consent: 'body' }` (see
   "Personal data").
8. `lib/reportRows/<category>.ts` and its test: `get<X>Rows(report, { t, units, currency })` returns
   the report as `ReportRow[]` (`types/report.ts`): the inputs, then the results (or the order in
   the plan), with `startsGroup` on the first row of the second group. A pure function; `lib/` doesn't call next-intl, so the component passes the
   translator in. A row's `id` names its meaning and never changes, `value` is the shown text, and
   `number` the unrounded value behind it in the shown unit or currency (none if the text isn't one
   number). `t`, `units` and `currency` only as far as the report needs them; the type of `t`
   is `ReturnType<typeof createTranslator<Messages, '<category>'>>`, once per file. Text that can
   round to a negative zero is rounded first (`-0.00`).
9. `app/[locale]/(calculators)/(<category>)/<x>-calculator/`: `page.tsx` (`generateMetadata`, which
   returns `createPageMetadata({ path, locale, title, description })`, and an async page whose H1 uses
   `getTranslations('calculators')` with `getCalculatorWithPathname(...).id`,
   rendering `<Calculator><Info /></Calculator>`), `Calculator.tsx` (form + `useCalculator` +
   `useQuery(getCalculations)` + `FormControlsTop`, with `getCalculationsApiUrl('<id>')` and
   `getCalculationsQueryKey('<id>')`; `defaultValues` has every field, `null` for optional ones.
   A required field always has a default value, also when it is hidden at first: every question of a
   calculator shows the same example from another side. Those with several questions keep their
   defaults in `constants/defaultInputs.ts`, whose test checks that the questions agree, and call
   `fillEmptyFields` of `useCalculator` with the fields that a newly chosen question shows;
   schema via `useMemo(() => create<X>FormDataSchema(tValidation), [tValidation])` with
   `const tValidation = useTranslations('validation')`; renders its `children`, the Info page, after
   the report), `Report.tsx` (`ReportSection` with `<ReportRows rows={get<X>Rows(...)} />`, ending
   with `<CalculatorDisclaimer category="<category>" />`), `Info.tsx` (server component: static
   explanation, then the disclaimer paragraph, then `ReportSource`). Form and report texts go in
   `messages/<locale>/<category>.json` under `<id>` (`useTranslations('finance')`,
   `useTranslations('aviation')` and so on). Info texts go in
   `messages/<locale>/info<Category>.json` under `<id>` (async `Info` with
   `getTranslations('infoFinance')`, `getTranslations('infoAviation')` and so on). Select and radio options keep their values in
   `constants/data.ts`; labels go in `<category>.options.<list>.<value>` (finance: by `id`), and
   a new list goes into the `<category> option messages` test in `lib/utils.test.ts`.

### Pitfalls of the shared collection

- `formData` is `Json`, which has no shape in the database: the zod schema is the only check.
- An empty optional value is missing from the saved data, not `null`. Check optional values with
  `== null` or `??`, never `=== null`. `useCalculator` opens a missing input as `null` (empty), never
  as its default (`withMissingInputs`). Only when someone chooses another question,
  `fillEmptyFields` gives the required fields that it shows their defaults. Rows keep their missing
  keys, so inputs use `value={field.value ?? ''}`.
- Dates are `YYYY-MM-DD` strings. A `Date` object would be stored as `{}`, without an error and
  without a type error.
- Numbers come back rounded to 16 digits (30.416666666666668 as 30.41666666666667). A select with
  such values saves a text id instead: the number would no longer be in its list.
- `calculate<X>` can get typed text instead of numbers: `useCalculationMutations` keeps it in the
  list after an update, until the page is reloaded (a known bug, see "Any time" in the roadmap).
  Read the values with `Number(...)`; `100 + '15'` is `'10015'`.

## Personal data

- A registry entry or profile type that holds health-related data sets `consent` (a value of
  `consentKinds`). Creating a record and changing its values then answer 403 with
  `code: 'consentRequired'` until the user agrees; renaming, reading and deleting never ask.
  `useCalculationMutations` answers the 403 with the consent window and repeats the save.
- Other route handlers use `hasConsent` and `consentRequiredResponse` from `lib/consent.ts`, and
  their forms `getMissingConsent` (`lib/queryFns/account.ts`) and `useConsentModal`. A new kind also
  needs its texts in `account.consent.<kind>`.
- `withdrawConsent` deletes every record the consent covers, and `getAccount` counts them for the
  warning. Both know the calculators; other data has to be added there.
- `CONSENT_TEXT_VERSION` goes up when the meaning of a consent text changes. Everyone is then asked
  again. The owner approves the English text.
- Create consents with `withdrawnAt: null`: in MongoDB, Prisma's filter for `null` doesn't find
  records without the field.
- A model with a `userId` has a `user` relation with `onDelete: Cascade`, and `getAccountData`
  (the download) reads it. Tests in `app/api/account/route.test.ts` check both.
- The `jwt` callback looks users up by id and throws when there is none, which signs a deleted user
  out. Never return the token instead.

## Adding an aviation calculator

Follow "Adding a calculator" with these differences:

1. Base units everywhere except the form: kt, ft, NM, hPa, °C, L, ft/min, degrees. Saved formData,
   API bodies, `calculate<X>` input/output and stored values use base units and are never rounded.
2. `lib/units.ts`: if the calculator needs a quantity that has no preference yet, add it to
   `unitQuantities`/`unitOptions` (exact conversion factors, cited) and `unitFractionDigits` (a
   unit that needs other digits sets `fractionDigits` on its option), as an optional field on the Prisma `unitPreferences` type, to `createUnitPreferencesSchema` (with its message in `validation.preferences.invalidUnit.<quantity>`), and test it
   in `lib/units.test.ts`. Add its labels in every language to `messages/<locale>/units.json`
   (`quantities.<quantity>`, `options.<quantity>.<value>` as `"<name> ({symbol})"`; checked in
   `lib/units.test.ts`). The Units tab of the Preferences modal picks it up automatically.
3. `schemas/aviation.ts`: `create<X>FormDataSchema(units, t)` using `unitNumberFieldSchema` with limits
   in base units; the registry entry uses `parseInBaseUnits(create<X>FormDataSchema)`.
   Infer `I<X>FormData` from `ReturnType<typeof create<X>FormDataSchema>`. Limits are checked in base units (same on client
   and API); messages show them rounded inwards in the user's unit. Optional fields wrap
   `.nullish()` in `z.preprocess(emptyToUndefined, ...)`. A calculator without unit fields
   (heading) uses `create<X>FormDataSchema(t)`, `parseWith` and no `unitFields`.
4. `lib/calculatorFns/aviation.ts`: `calculate<X>` takes and returns base units. Cite the formula source in
   a one-line comment.
5. `Calculator.tsx`: export a module-level `<x>UnitFields` map (`UnitFields<I<X>FormData>`, must
   be a stable reference), base-unit `defaultValues`, schema via
   `useMemo(() => create<X>FormDataSchema(units, tValidation), [units, tValidation])`, pass `unitFields` to `useCalculator`,
   and use `NumberInputWithIcon iconType="unit"` with `getUnitSymbol(...)` (`unitSymbol="°"` for
   directions; `min0={false}` for inputs that may be negative). Units with more than 2 display
   digits (arm in m) pass `fractionDigits={getUnitFractionDigits(...)}`; inputs show at least 2.
   A variable list of rows (`useFieldArray`) uses a nested map for the array field
   (`{ stations: { weight: 'weight', arm: 'arm' } }`). Each row carries a `rowId`: keep it in the
   row schema (`z.string().optional()`), append rows with `rowId: createRowId()`, pass
   `withRowIds(defaultValues, unitFields)` to `useForm`, and use `field.id` as the React key.
   `useCalculator` adds ids on load (`withRowIds`) and strips them from saved data (`withoutRowIds`);
   the server drops them too (`toStoredFormData`), so a `rowId` is never stored.
6. `get<X>Rows`: format unit values with `formatBaseValue` in the user's units, never
   `formatUnitValue` directly on base values; `number` is `fromBaseUnit(...)`. `Report.tsx` ends with
   `<CalculatorDisclaimer category="aviation" />`.
7. `Info.tsx`: explain the formula and sources (texts in `infoAviation.<id>`), then
   `<p>{tCommon('disclaimers.aviation')}</p>`, then `ReportSource`.
8. `constants/calculators.ts`: `category: 'aviation'`.
9. Tests: formula tests with expected values from ICAO/FAA/E6B worked examples or exact
   derivations; schema tests in base units and in at least one non-base unit (message shows the
   user's unit).

## Adding a fitness calculator

Follow "Adding a calculator". Fields with a unit preference (weight, running distance, pace) follow steps 1–6 of "Adding
an aviation calculator" (base units, `unitNumberFieldSchema`, module-level `unitFields`,
`formatBaseValue`). Other values (reps, percentages) are formatted in fixed `en-US`, not
`formatNumber`. Reports end with `<CalculatorDisclaimer category="fitness" />`; `Info.tsx` (texts in
`infoFitness.<id>`) has `<p>{tCommon('disclaimers.fitness')}</p>` before `ReportSource`. Sources,
worked examples and expected test values follow the aviation pitfalls (only cite sources that were
opened).

## Adding an everyday calculator

Follow "Adding a calculator". Numbers are formatted like the finance numbers, in the browser locale
with 2 decimals (`formatNumber(value, 2)`, `formatPercentage`), also the limits in messages. Plain
numbers use `NumberInputWithIcon iconType="none"`. Reports end with
`<CalculatorDisclaimer category="everyday" />`; `Info.tsx` (texts in `infoEveryday.<id>`) has
`<p>{tCommon('disclaimers.everyday')}</p>` before `ReportSource`. No rates, holidays or other facts
that change by country or year: the user types them.

## Pitfalls in aviation calculators

- Reports use `formatBaseValue`, never `formatUnitValue` on base values; 2 decimals, altitudes whole, headings whole degrees.
- Display digits are per unit: use `getUnitFractionDigits(quantity, unit)` (ft/min whole, m/s 2), never `unitFractionDigits[quantity]`, for report values and limit messages.
- zod `superRefine` runs even after field errors: run cross-field checks only when the involved fields passed their own checks.
- No `NaN`/`Infinity` at exact limits: clamp `asin`/`acos` arguments, use tolerances; check computed results stay within their own limits.
- Optional fields use `.nullish()` with `null` defaults; never turn empty optional values into 0.
- Optional fields parse `''`/`null` to `undefined` (`emptyToUndefined`), not `null`; schema tests expect `undefined`.
- A value that means "none" (wind 0) requires no dependent fields; `.transform` clears them (`windType: null`).
- Inputs that allow negative values need `min0={false}` (keypad with a minus key).
- A new unit quantity also goes in `createUnitPreferencesSchema` (message in `validation.preferences.invalidUnit.<quantity>`), `messages/<locale>/units.json`, the Prisma `unitPreferences` type and every test fixture listing all units.
- Untouched fields keep exact base values; never round stored values.
- `xs` is generated after `sm` in the CSS: don't combine `xs:` and `sm:` on the same property.
- Only cite a source as confirming a value if it was actually opened and checked; otherwise say so.
- Rules of thumb (in `Info.tsx` only) come from sources actually opened, with page, next to the exact value.
- Cite the printed page: in text extracted from FAA PDFs the page number is a footer, so text belongs to the number after it.
- When a source rounds intermediate steps (PHAK 3.18, IPH 750 fpm), assert the exact value and a stated tolerance to the source's figure, with a comment why.
- Compute expected values in a standalone script (e.g. Python `decimal`), never with the code under test; name the method in a test comment.
- Every calculator's tests need an independent verification method (vector addition, inverse formula, feeding results back).
- After implementing, update the calculator's plan file (and the epic checklist) to match the code; when a plan and the code differ, follow the code.
- Temperature differences (ISA deviation) convert without offset (`fromBaseTemperatureDifference`); never `fromBaseUnit` on a difference.
- Signed differences use `formatTemperatureDifference` (`+5.00 °C`); never-negative ones (dew point spread) use `formatUnsignedTemperatureDifference`.
- Derive labels from the displayed value: a WCA side or sign follows the rounded value (no side at `000°`, north shows `360°`).
- Outside a formula's valid range (Mach ≥ 1, above the tropopause), reject the input or return `null` with a report message; never extrapolate.
- What is stored is what zod returns, without `null`, `undefined` and `rowId` (`toStoredFormData`). `PUT` replaces the whole `formData`, so cleared optional values are removed.
- `unitFields` and `getUnitContext` must be stable module-level references, or `useCalculator`'s unit-conversion effect reruns on every render.
- Schemas are memoized on `[units, tValidation]` (`useTranslations` returns a stable `t` per locale); never build a schema in render without `useMemo`.
- Aviation values are formatted in fixed `en-US` (dot decimals), not the browser locale (e.g. Mach `toFixed(3)`, not `formatNumber`).
- Hidden inputs keep their form value: validate only the shown fields and clear form errors when switching which fields are shown.
- "Solve for" fields are `z.unknown()`, validated in `superRefine` only when shown; `.transform` stores hidden fields as `null`.
- Check computed results by running `calculate<X>` in `superRefine`; report only the first exceeded limit, on a field always involved (`solveFor`, `elevation`).
- Cross-field comparisons (dew point vs temperature, headwind vs TAS) use the same relative tolerance as the unit limits.
- Reuse shared constants and helpers (`NAUTICAL_MILE_IN_METRES`, `FOOT_IN_METRES`, `STANDARD_GRAVITY`, `UNIT_LIMIT_TOLERANCE`, ISA and angle helpers); export them instead of redefining.
- zod 3.22 `z.preprocess` skips its inner schema once an earlier field has an issue; document it as a `BUG:` test, don't work around it.
- Calculators extending `lib/units.ts`, Prisma `unitPreferences` and the Preferences modal: merge one before starting the next (or build them in sequence on one branch).
- Match rows by `rowId`, never by index: exact base values of rows follow their id through deletes, additions, reorders and unit changes.
- Row ids are internal only: `rowId` matches rows and `field.id` is the React key. Never render either into DOM attributes (`id`, `htmlFor`, `aria-*`); server and browser counters differ and cause hydration mismatches. Derive DOM ids from the field path (`stations.2.arm`).
- `z.coerce.number` reads `''` as 0. Where a silent 0 gives a plausible but wrong result (W&B weights, fuel, arms), use `z.unknown()`, report empty values as required in `superRefine`, and don't set empty inputs to 0 on blur.
- `unitNumberFieldSchema` has no unit context; fuel masses need the density, so check fuel limits in `superRefine` with `createUnitLimits(..., { context })` or a base-unit comparison.

## Conventions

- Format money with `formatCurrency(value, currency)` from `lib/utils` (locale comes from the
  currency); `currency` from `useCurrencyStore`.
- Format aviation values with `formatBaseValue(value, quantity, units[quantity])` from `lib/units`
  (`value` in base units); `units` from `useUnitsStore`.
- Every calculator's `Report.tsx` ends with `<CalculatorDisclaimer category="<category>" />`, and
  every `Info.tsx` has `<p>{tCommon('disclaimers.<category>')}</p>` (`getTranslations('common')`)
  before `ReportSource`. Adding a category to `calculatorCategories` requires adding its text to
  `common.disclaimers` in every language (a missing `en` text is a type error in
  `CalculatorDisclaimer`), its labels in `calculators.categories` and `landing.categoryCalculator`
  (checked in `lib/filterCalculators.test.ts`), its icon in `categoryIcons` in `app/[locale]/page.tsx` (a
  missing one is a type error), its name in `landing.description` and `app/manifest.ts`, the
  `<category>` and `info<Category>` namespaces, and `<category>.ts` in `schemas/`,
  `lib/calculatorFns/` (both also in their `index.ts`) and `lib/reportRows/`. A category needs at
  least one calculator, so both come in the same pull request.
- `PUT /api/auth/preferences` replaces the whole preferences object: every
  `updateUserPreferences` call sends `theme`, `currency`, `locale` and `units`.
  `theme` is the user's choice (`theme` from `useTheme`, through `parseTheme`), never
  `resolvedTheme`, which would replace `system` with `light` or `dark`.
- Keep the free-plan limit checks: client-side (`checkCalculationLimit` in `lib/queryFns`, which
  throws the translated `limitMessage` passed by `useCalculator`) and server-side
  (`createCalculation` in `lib/calculations/handlers.ts`: a count before saving, and
  `fitsWithinLimit` after it, because requests that arrive together can all pass the count).
- `params`, `searchParams`, `cookies()` and `headers()` are promises: await them.
- A change that stores something new about a user, sets a cookie, keeps something in the browser or
  sends data to another company also updates `infoPrivacy` in every language, and
  `privacyUpdatedAt` in `constants/data.ts`.
- Use the `@/` import alias.
- Code that runs in the browser imports `@/schemas/<area>` and `@/lib/calculatorFns/<area>`, never
  `@/schemas` or `@/lib/calculatorFns`: those load every area (a lint rule checks it). The index
  files are for tests and the server. A large library that is needed only after a click or a result
  loads on demand (`next/dynamic`, `await import(...)`) and handles a failed download.
- The full-screen spinner (`isGlobalLoading`) shows only while something is saved. The page can be
  used while the session and the user load, so a button that needs them is `disabled` while
  `status === 'loading'`.
- New route handlers for signed-in users run inside `handleRequest`, which passes them `user` and
  `t` and answers errors: 401 without a valid user, 400 with the first zod issue message, 404 for a
  missing record, 500 for the rest. Read bodies with `readJsonBody`.
- Never put `session?.user.id` in a `where`: Prisma drops `undefined` filters, so the query would
  reach every user's records. Use `user.id` from `handleRequest`.
- Handlers without `handleRequest` (`app/api/auth/`) must `return` their error responses in `catch`
  blocks: `400` with the first zod issue message for a `ZodError`, `500` with
  `t('somethingWentWrong')` for other errors.

## Translations

### Locale

- Locales: `locales`, `Locale`, `defaultLocale` (`en`) in `constants/data.ts`. First visits are
  English (no `Accept-Language` detection).
- `htmlLang` in `constants/data.ts` has the code for browsers and search engines: `<html lang>`,
  `hreflang` and `:lang(…)` in `app/globals.css` use it. It differs from the locale in Chinese
  (`zh-Hans`, address `/zh`).
- A page's language comes only from its address. `/fi/…` is Finnish for everybody, whatever the
  cookie says. `proxy.ts` reads the `NEXT_LOCALE` cookie: an address without a language opens in the
  chosen one, with one redirect (`getChosenPath`). `/en/…` leads to the address without it.
- Only `setLocale` of `useLanguage()` writes the cookie, so that a shared link never changes a
  choice. next-intl's own cookie, language detection and `Link` header stay off (`i18n/routing.ts`).
- The matcher in `proxy.ts` skips addresses with a dot. A route in `app/` that isn't a page and has
  no dot, such as `opengraph-image`, has to be named there, or it gets a language and is not found.
- API addresses have no language. The page sends its own in the header `X-Locale` (an axios default,
  set in `components/providers/index.tsx`). `getRequestLocale` (`i18n/server.ts`) reads the header,
  then the cookie. It is only for route handlers; neither value is trusted as is.
- Stored preferences change the language only in a browser without the cookie
  (`UserPreferencesProvider`), otherwise they would fight against every shared link.
- `User.preferences.locale` is optional in Prisma (older users have none) but required by
  `createUserPreferencesSchema`. A missing stored locale must not trigger a preferences write.

### Server and client

- Server components: `getTranslations('<namespace>')` / `getLocale()` from `next-intl/server`.
  Client components: `useTranslations('<namespace>')`; the locale and `setLocale` (writes the
  cookie and opens the page in the new language) come from `useLanguage()`.
- `Link`, `useRouter`, `usePathname`, `redirect` and `getPathname` come from `@/i18n/navigation`, never
  from `next/link` or `next/navigation` (a lint rule checks it). Write and compare addresses without a
  language (`href="/privacy"`, `pathname === '/'`). `redirect` takes `{ href, locale }`. Another
  website gets an `<a>`. Addresses for `signIn` and `signOut` go through `getPathname`.
- A change of the language starts the whole page again, the layout too: forms are empty, and stored
  preferences are read again. Finish a save before calling `setLocale` (`PreferencesModal`).
- Components without `'use client'` that render on both sides (`ReportSection`, `ReportSource`:
  server in Info pages, client in reports) or only inside client components use
  `useTranslations`, which works in both; only components rendered by server components may be
  async with `getTranslations` (`Nav`, `Footer`, `BackButton`, `Info`).
- `NextIntlClientProvider` in `app/[locale]/layout.tsx` sends every namespace except `info*` to the client
  (`getClientMessages` in `i18n/messages.ts`). Namespaces read only by the server-rendered
  Info pages are named `info<Category>` (`infoFinance`, `infoAviation`, `infoFitness`, `infoEveryday`), and the
  privacy page has `infoPrivacy`; never use them in client components.
- Every `page.tsx` has a `generateMetadata` that returns `createPageMetadata` (`lib/pageMetadata.ts`)
  with its address without a language, `locale: await getLocale()` and texts from `getTranslations`. A
  page for everyone also goes into `indexedPaths`: it gets a canonical address, the addresses of its
  other languages, Open Graph data and a place in the sitemap for every language. Every
  other page gets `noindex`; never block it in `app/robots.ts`, where `noindex` couldn't be read.
  The layout has no title. `app/manifest.ts` stays English: it is prerendered at build time, the
  same for everyone.

### Namespaces and keys

- Messages live in `messages/<locale>/<namespace>.json` (camelCase keys, ICU syntax). Add every key
  to every language in the same change. A new namespace file also goes into `loadMessages` and
  `Messages` in `i18n/messages.ts`.
- Namespaces: `common` (shared buttons and labels, toasts such as `calculationCreated` and
  `calculationImported` with `{name}`, `disclaimers.<category>`, `currencies.<value>`), `nav` (nav
  bar, login modal, account menu, theme names), `preferences` (Preferences modal), `premium` (premium modal and
  plans), `account` (account page, consent questions), `footer`, `landing` (landing page and search,
  site metadata, thank-you and auth callback
  pages), `calculators` (`<id>.name`, `<id>.description`, `categories`), `units` (`quantities`,
  `options.<quantity>.<unit>`), `finance`, `aviation`, `fitness` and `everyday` (form and report texts under
  `<id>`, option labels under `options.<list>`), `info<Category>` (Info texts under `<id>`; headings
  shared by several Info pages at the root, e.g. `keyTakeaways`, `keyTerms`, `accuracy`),
  `infoPrivacy` (privacy page) and `validation` (route errors, `generic`, `calculationName`,
  `preferences`, `<id>`).
- `lib/` code doesn't call next-intl; components pass translated labels in. Constants and `lib/`
  keep values; labels come from messages by value (unit labels in `units.json`, currency names in
  `common.currencies`, aviation, fitness and everyday option lists in
  `<category>.options.<list>.<value>`). Constants without a `value`, or whose values can't be keys
  (decimals such as `depositFrequencies` 91.25), get a camelCase `id` for the lookup
  (`calculators`, `featuredApps`, `footerLinks`, `footerSocialMedia`, `plans[].features`, the four
  finance option lists in `finance.options`); remove English fields no longer read.
- A word that depends on a value (side, direction, "remaining") is a whole-phrase key with the
  value as an argument (`{speed} from the right`, `{angle} left`); never concatenate translated
  fragments. Conditional headers (headwind/tailwind) are separate keys. The one exception is
  the generic validation templates below.
- Values inside a label are ICU arguments passed as already formatted strings (`{amount}/m`,
  `{duration} Years`, `Total Return {symbol}`), so number formatting stays as today. Reports
  look options up with `getDurationMultiplier`, `getContributionFrequency`, `getDepositFrequency`
  (`lib/utils`), which fall back for values outside the lists.
- A message key built from several values (`options.${quantity}.${unit}`) needs a cast to the
  key type (`Parameters<typeof t>[0]`) and a test that every combination has an `en` message.
- Inline elements inside a sentence (calculator links in Info pages) use `t.rich` with a tag
  (`<link>…</link>`) mapped to the component in the JSX; the link text stays in the message so it
  can be inflected. Such a link is `inline` and `whitespace-normal`: a long name has to wrap.
- Text default values (weight and balance station names) are built in the component from messages
  (`useMemo` on `t`). Saved values are never translated, and no logic may identify a row by its text.
- Landing page search (`filterCalculators`) matches the shown name and description and the English
  name (from `loadMessages('en')`), case- and accent-insensitively (`paa` finds `pää`).

### Validation

- Validation messages (`messages/<locale>/validation.json`): schema factories take a
  `ValidationTranslator` (`create<X>FormDataSchema(units, t)`, `create<X>FormDataSchema(t)`);
  clients pass `useTranslations('validation')`, route handlers the `t` of `handleRequest` or
  `await getValidationTranslator()`.
  Only generic predicates are templates, in `validation.generic`, with an invariant `{field}`
  slot: fi `{field}: arvo …`, sv `{field}: värdet …`, es `{field}: el valor …`, so they read
  correctly with singular and plural field names and nothing agrees with `{field}`. In zh the verb
  follows directly (`{field}必须…`), so a field name there ends with a Chinese character or a bracket. Field names are in
  `validation.<id>.fields.<field>` (the form label, sentence case); everything else (cross-field,
  computed-result and select messages) is a whole sentence in `validation.<id>`. Limits are
  passed as formatted strings (`{limit}`: `200.00 kt`, `24 h`, `0°`).

### Untranslated text and terminology

- International aviation abbreviations (TAS, CAS, IAS, QNH, QFE, ISA, AGL, MSL, METAR, CG) and E/W
  in `formatVariation` stay untranslated; an abbreviation used alone is still a key
  (`aviation.densityAltitude.qnh`). Product names (`fuelTypes`: AVGAS, Jet A) keep their `label`.
- Fitness abbreviations (1RM, MET, bpm, kcal) and formula names (Epley, Brzycki, Tanaka, Karvonen)
  stay untranslated. Compendium activity names are translated; their numbers and units stay as in
  English.
- Info messages keep numbers (en-US format), unit symbols, formulas, abbreviations and source
  titles exactly as in English; unit words and "p." are translated, and quotations from English
  sources are paraphrased without quotation marks. Everyday texts in Finnish, Swedish and Spanish
  write a non-breaking space before the percent sign (`15\u00a0%` in the JSON file). In Spanish the
  other texts do too, except the fitness texts. Chinese texts write no space there.
- Language names in the Preferences modal (`localeNames` in `constants/data.ts`) are shown in their
  own language and not translated.
- `docs/translating.md` is the process for every new text and every new language: glossary,
  translation, tests, a check by a new agent, corrections, a look at the page. Nobody reviews
  translations by hand.
- `docs/glossary/<locale>.md` has the words of each language and how it writes (tone, quotation
  marks, spaces). A new term goes there first, with a source that was opened or "own choice" and the
  reason. Aviation terms: the official ones (EU regulations, Traficom, Transportstyrelsen).

### Formatting

- `app/globals.css` sets the font: Poppins (`--font-poppins`) for every language, and in Chinese the
  device's own font behind it, because Poppins has no Chinese characters. Chinese has no italics.
- The layout follows the text direction, so that it can be mirrored for a language written from right
  to left (`localeDirections` in `constants/data.ts`, all `ltr` today):
    - Classes: `ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`, `border-s`, `rounded-s`
      and `gap-` with `flex`, never `ml-`, `left-`, `text-left` or `space-x-`. A test checks it. In
      a class that overrides another one, both have to be of the same kind: `px-` doesn't
      replace `ps-`.
    - A value outside `ReportGroup` and `ReportRows` (a table cell, a chart's tooltip) goes into
      `ReportValue`, and a formula with a line of its own into `Formula`. Without them `−5.00 °C`
      would have its minus sign on the wrong side.
    - Number fields, charts and drawings of real things (runways, wind) stay left to right
      (`dir="ltr"`). Arrows that mean "back" or "next" are mirrored with `rtl:-scale-x-100`.
    - A name or an email that is cut off is a `<bdi className="truncate">` inside a `flex`.
    - To look at it: add `?dir=rtl` to any address while `npm run dev` runs. The production build
      doesn't have it.
- Number formatting doesn't change with the language: aviation and fitness values in fixed
  `en-US`, money by currency (`formatCurrency`), other finance numbers, everyday numbers and percentages in the
  browser locale (`formatNumber`, `formatPercentage`).

### Tests

- `messages/messages.test.ts`: every locale has the same files and keys as `en`, only non-empty
  strings, and the same ICU arguments and rich-text tags. `infoPrivacy` has no placeholder such as
  `[COMPANY]`. Every translation has the numbers, symbols, units and abbreviations of the English
  text and the plural forms of its language, no text is left in English, and there are only the
  digits 0–9 and no invisible characters. A difference that is right goes into `exceptions` there,
  with a reason; the code is in `lib/messageChecks.ts`.
- `i18n/messages.test.ts`: `loadMessages` loads every namespace file; `getClientMessages` drops
  only `info*`.
- `lib/pageMetadata.test.ts`: every `page.tsx` calls `createPageMetadata` with its own address,
  every calculator folder is in `constants/calculators.ts`, and what the sitemap has.
- `lib/directionClasses.test.ts`: no class in `app/` and `components/` names a fixed side. It says
  which class to use instead. A class that is right in both directions goes into `allowedClasses`.
- `proxy.test.ts`: where an address leads with and without a chosen language, and which addresses
  `proxy.ts` skips.
- `lib/filterCalculators.test.ts`: an `en` name and description for every calculator, the `id`
  derived from the url, and category labels. `lib/units.test.ts`: an `en` label for every quantity
  and unit option. `lib/utils.test.ts`: an `en` label for every option of each list
  (`<category> option messages`; add new lists there), and Compendium numbers and units unchanged
  in the other languages.
- `schemas/<area>.test.ts` build the schemas with the English `t` (step 5 of "Adding a
  calculator"), `schemas/index.test.ts` checks Finnish messages of every area; route tests mock `next/headers` for the locale (see Testing).

## Testing

- New or changed logic in `lib/`, `schemas/`, `hooks/` or `lib/queryFns/` gets unit tests in the
  same task. Tests live next to the source as `*.test.ts`.
- Bug fixes: first write a test that fails because of the bug, then fix the code so it passes.
- Expected values come from the spec, formulas or worked examples, never from running the
  current code.
- Vitest runs in a Node environment. Don't add React component tests or new test dependencies
  (jsdom, Testing Library, Playwright) without asking.
- Mock external calls the way `lib/queryFns/calculations.test.ts` mocks axios. Never call the
  real database, Stripe or auth providers in tests. Route tests mock `cookies` and `headers` of
  `next/headers` for the locale (`app/api/[calculations]/route.test.ts`).
- Stripe (checkout, webhook, customer portal) and auth flows are intentionally not tested, except
  the `jwt` callback (`app/actions/auth.test.ts`). Don't add tests for them unless asked; mock subscription status where needed.
- If you find a bug you aren't fixing in the current task, add an `it.fails` test named
  `BUG: ...` instead of changing the code.
- Known bugs are `it.fails` tests named `BUG: ...`. When fixing a bug, change its `it.fails` to
  `it` and remove the `BUG: ` prefix.

## Code style

- Formatting is enforced by Prettier via `.prettierrc` (tabs, width 4, single quotes,
  print width 100, `es5` trailing commas); `.prettierignore` excludes `.next`, `node_modules`, `package-lock.json`.
- Components: `const Name = (props) => {...}` arrow functions with `export default Name`; props
  typed with `interface` (`interface ReportProps`). shadcn/ui files are formatted by Prettier like the rest of the code.
- Naming: component files/folders PascalCase (`Form/SubmitButton.tsx`); routes kebab-case;
  hooks `useX.ts`; lib/constants camelCase; shadcn files lowercase.
- `page.tsx` and `layout.tsx` are server components; anything using hooks/state
  (`Calculator.tsx`, most `Report.tsx`, providers, Nav, Form) starts with `'use client';`.
  `Info.tsx` is a server component: `page.tsx` renders it and passes it to `Calculator` as
  `children`. Don't import it in `Calculator.tsx`; it would render on the client.
- Data: client calls `lib/queryFns/*` (axios) via TanStack Query; calculation mutations go through
  `useCalculator` → `useCalculationMutations` (toasts + query invalidation). Route handlers do
  the DB work via `db` from `lib/db`, for calculations through `lib/calculations/`. There are no
  server actions; use a route handler.
- Zustand: one store per file in `hooks/` (`useCurrency`, `useUnits`, `useLoadingStore`,
  `useLoginModal`, `usePremiumModal`), `create<Interface>()((set) => ...)`, default-exported; `persist` only for currency and units.

## Known issues (don't copy these patterns)

- Misspelled names: `ENTERPRICE_VALUE_*` constants and `lib/createCounpoundInterestChartData.ts`.
  Use correct spelling in new code; don't rename existing ones unless asked.
- The folder `components/Footer.tsx/` has `.tsx` in its name.
- Existing `react-hooks/exhaustive-deps` lint warnings. Don't fix them unless asked; changing hook
  dependencies can change behavior. New code shouldn't add new warnings.

## Rules for the agent

- Match the style and patterns of the surrounding code. Don't refactor, rename or restyle code
  outside the scope of the task.
- Run `npm run lint`, `npm run typecheck`, `npm run format:check` and `npm test` after
  changes; fix errors before finishing.
- CI (`.github/workflows/ci.yml`) runs `npx prisma generate`, lint, typecheck, format check and
  tests on every PR and push to `master`. It doesn't build; Vercel builds every push.
- Don't add new dependencies without asking. Keep changes small and focused.
- Never edit or print `.env*` files or secrets (`.env.example` holds names only and may be edited).
- After changing `prisma/schema.prisma`, run `npx prisma generate`. Never run
  `prisma db push` without asking, since it changes the real database.
- Don't change Stripe or auth logic unless the task is explicitly about it.
- Reuse existing shadcn/ui and `components/Form`/`Report` components before creating new ones.

## Git

- Never run `git push`, `git merge`, `git rebase`, `git stash` or create/switch branches
  unless I explicitly ask in the current task.
- Only commit if I've said so in the current task (e.g. "you can make commits"). Without
  that, leave changes uncommitted. Only commit files related to the task.
- Exception for plans: when I ask you to implement a plan from `docs/plans/`, do the following
  without asking again. Create the branch it names and commit there, in the commits the plan lists.
  When the plan is done and all checks pass, look through the diff for secrets and private data
  (the repository is public), push the branch and open a pull request into the plan's `epic/`
  branch. Merging, force pushes, pull requests into `master` and any other branch still need my
  explicit request.
- Never run destructive commands (`git reset --hard`, `git clean`, `git checkout -- .`,
  `git restore` on files you didn't change, force push) even if asked to "clean up". Ask me
  first and explain what would be lost.
- Read-only git commands (`git status`, `git diff`, `git log`, `git show`, `git blame`) are
  always fine.
- Commit messages: short, imperative mood, no trailing period (e.g. "Add dividend yield
  calculator").
- Branch names: `<type>/<short-kebab-case-description>`, e.g. `feature/savings-goal-calculator`.
  Types: `feature/` (new functionality), `fix/` (bug fixes), `chore/` (tooling, config,
  dependencies), `docs/` (documentation only), `test/` (tests only), `epic/` (long-lived
  integration branch for a larger feature set).
- When I ask you to start work on a branch without naming it, propose a name following this rule.
- Always create new branches from an up-to-date `master`, except feature branches that belong
  to an epic: create them from the up-to-date `epic/` branch, and target their PRs at the epic,
  not `master`.
