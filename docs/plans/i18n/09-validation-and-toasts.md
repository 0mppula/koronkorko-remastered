# 09 Validation Messages and Toasts

Branch: `feature/i18n-validation` (from an up-to-date `epic/i18n`, after 05–08). Last,
because it changes the schemas every calculator uses (approach: Decided 6 in `00-epic.md`).

## Goal

Translate every validation message (client forms and API responses) and every toast.

## Strings and sources

| Source                                                                                                                                                                                             | Strings                                                                                                                                                                                                                              | Runs on           |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------- |
| `schemas/index.ts` helpers (`numberFieldSchema`, `positiveNumberFieldSchema`, `greaterThanZeroNumberFieldSchema`, `positiveNumberFieldSchemaWithMax`, `createUnitLimits`, `unitNumberFieldSchema`) | required, invalid type, negative, greater than, "cannot be greater than {limit}" with the limit formatted in the user's unit and rounded inwards                                                                                     | client and server |
| `schemas/index.ts` per-calculator messages and `superRefine` cross-field checks                                                                                                                    | ~50+ distinct messages (e.g. "Name cannot be empty", "Dew point cannot be higher than the temperature", "Gust speed must be greater than wind speed", computed-result limits on `solveFor`/`elevation`)                              | client and server |
| `schemas/index.ts` enum `errorMap`s                                                                                                                                                                | "Invalid theme", "Invalid currency", "Invalid language" (01), "Fuel type must be AVGAS or Jet A", ...                                                                                                                                | client and server |
| `app/api/**/route.ts` (every calculation route, preferences route, user route)                                                                                                                     | "Not Authorized" (401), "You have reached the maximum number of calculations allowed for your plan." (400), "Something went wrong" (500), "Invalid request body" (400), first zod issue (400)                                        | server            |
| `lib/queryFns/calculations.ts` (`checkCalculationLimit`)                                                                                                                                           | the same free-plan limit message on the client                                                                                                                                                                                       | client            |
| `hooks/useCalculationMutations.ts`                                                                                                                                                                 | "Calculation created/deleted/renamed/updated", four "Something went wrong while … your calculation…" fallbacks; shows `err.response.data.error` when present                                                                         | client            |
| `hooks/useCalculator.ts`                                                                                                                                                                           | "Calculator cleared", "Calculation updated", "Invalid field values", "Please login to save calculation", "Calculation closed", `` `${name} imported` ``, `` `${name} has invalid values…` ``, "Please login to import a calculation" | client            |
| Other toasts (preferences, login, export) moved in 02, 03 and 05                                                                                                                                   | —                                                                                                                                                                                                                                    | client            |

Not translated: the Stripe webhook responses (they go to Stripe), axios's own `err.message`
("Network Error") in the save toast, and zod defaults only the API can return ("Required",
"Expected object, received string" for a missing or invalid `formData`).

## Approach

Decided 6 in `00-epic.md`: **schema factories take a translate function**.

- **Factories:** every schema is a factory: `create<X>FormDataSchema(t)` for plain schemas,
  `create<X>FormDataSchema(units, t)` for unit-aware ones, plus
  `createCalculationNameStringSchema`, `createCalculationNameFormDataSchema`,
  `createUnitPreferencesSchema`, `createUserPreferencesSchema`, `createPreferencesFormSchema`. The
  module-level `<x>FormDataSchema` constants are gone. Helpers take `t` first
  (`numberFieldSchema(t, field)`, `unitNumberFieldSchema(t, field, quantity, unit, limits)`,
  `headingFieldSchema(t, field)`, `wholeNumberWithinFieldSchema(t, field, …)`,
  `unitValueSchema(t, quantity)`); `field` is the translated field name. `createUnitLimits` is
  unchanged: it formats the limit (`200.00 kt`), passed as `{limit}`.
- **Type:** `ValidationTranslator = ReturnType<typeof createTranslator<Messages, 'validation'>>`
  (type-only imports in `schemas/index.ts`), exactly what `useTranslations('validation')` returns.
  `I<X>FormData = z.infer<ReturnType<typeof create<X>FormDataSchema>>`.
- **Client:** each `Calculator.tsx` builds its schema with
  `useMemo(() => create<X>FormDataSchema(units, tValidation), [units, tValidation])` (`[tValidation]`
  without units), not `useCalculator`: `useForm` and its resolver are created before
  `useCalculator` runs. The save, rename and preferences modals do the same.
- **API:** `i18n/server.ts` has `getRequestLocale()` (`cookies()` + `parseLocale`, also used by
  `i18n/request.ts`, so the cookie is still read in one place) and `getValidationTranslator()`
  (`createTranslator` with `loadMessages(locale)`, namespace `validation`). Every handler starts
  with `const t = await getValidationTranslator()`, builds unit-aware schemas with
  `BASE_UNITS`, and returns `t('notAuthorized')`, `t('calculationLimitReached')`,
  `t('somethingWentWrong')`, `t('invalidRequestBody')`. Status codes are unchanged.
  `getTranslations` from `next-intl/server` was not used: outside the `react-server` condition
  (Vitest) it throws, so route tests couldn't run it, and `i18n/request.ts` ignores an explicit
  `locale`.
- **Client limit check:** `saveCalculation` takes `limitMessage`; `useCalculator.handleSave`
  passes `tValidation('calculationLimitReached')` (`lib/` doesn't call next-intl).
- **Toasts:** flat keys in `common` (`calculationCreated`, `calculationImported` with `{name}`,
  `saveCalculationError`, ...), from `useTranslations('common')` in both hooks.
- Limits keep today's rounding (inwards, in the user's unit); numbers stay `en-US` (Decided 2).

## Message structure (`validation.json`)

- Top level: `notAuthorized`, `calculationLimitReached`, `somethingWentWrong`,
  `invalidRequestBody`.
- `generic`: templates for generic predicates with an invariant `{field}` slot: `required`,
  `notString`, `tooLong` (`{max}`), `notNumber`, `notFinite`, `negative`, `greaterThan`, `min`,
  `max`, `atLeast` (`{limit}`), `between` (`{min}`, `{max}`), `wholeNumber`. "Must be greater
  than 0" is `greaterThan` with `limit: '0'`. fi templates are `{field}: arvo …` /
  `{field}: arvon on oltava …` and sv templates `{field}: värdet …` / `{field}: ett värde krävs`:
  the subject is always "arvo"/"värdet", so they read correctly with singular and plural field
  names (`Hankintahinta: arvo ei voi olla negatiivinen`, `Kiinteät kustannukset: arvo ei voi olla
negatiivinen`; `Kostnad: värdet får inte vara negativt`, `Fasta kostnader: värdet får inte vara
negativt`).
- `<calculatorId>.fields.<field>`: field names per calculator (the form label in sentence case),
  so a label can differ per calculator (Alkupääoma/Alkuarvo).
- `<calculatorId>.<key>`: whole sentences for cross-field, computed-result and select messages.
  Messages that inserted a raw value are separate keys (`resultingDistance`,
  `resultingGroundspeed`, `resultingTime`).
- `calculationName` (`fields.name`, `empty`), `preferences` (`invalidTheme`, `invalidCurrency`,
  `invalidLanguage`, `unitsRequired`, `invalidUnit.<quantity>`).

About 180 `validation` keys and 15 toast keys in `common` per locale.

## Decided

1. **Field names:** generic predicates are templates with an invariant `{field}` slot (correct for
   singular and plural field names, no agreement on `{field}`); everything else is a whole
   sentence. This replaces the earlier "whole sentence per field and predicate" rule (about 420
   keys instead of 180), and AGENTS.md was updated.
2. **One PR, three commits:** plumbing (factories, call sites, routes, API strings), messages and
   toasts, docs. A split by category doesn't work: the helpers are shared by all 28 schemas.
3. **English changes (owner):** "Name has to be a string" (was "Name is has to be a string"),
   "Please log in to save a calculation" (was "Please login to save calculation"), "Please log in
   to import a calculation" (was "login"), "Invalid vertical speed unit" and "Invalid running
   distance unit" (were the raw quantity ids), and "Event tries must be a whole number" / "Shares
   outstanding must be a whole number" instead of zod's "Expected integer, received float".
   Everything else in `en` is unchanged.

## Tests

- `schemas/index.test.ts` builds every schema with the English `t` (`createTranslator` from
  `messages/en/validation.json`, cast to `Messages`, since the tests can't use top-level `await`) under its old name, so
  the test bodies are unchanged. Only the vertical speed and running distance unit assertions
  changed (Decided 3); new: the whole number messages, "Name has to be a string", and a
  "Finnish messages" block (notNumber, negative, wholeNumber, tooLong, greaterThan, min and max
  in km/h, between, atLeast, required, a cross-field sentence) with the reviewed `fi` texts.
- `app/api/dividend-yield-calculations/route.test.ts` mocks `next/headers`: a `fi` cookie returns
  the Finnish 400 message, an invalid cookie returns English, and a `fi` 401 is "Ei
  käyttöoikeutta".
- `lib/queryFns/calculations.test.ts`: a free user at the limit gets the passed message and
  nothing is posted.
- `messages/messages.test.ts` and `i18n/messages.test.ts` cover the new namespace.

## Files changed

1. `schemas/index.ts` + test, `types/calculations.ts`.
2. `i18n/server.ts` (new), `i18n/request.ts`, `i18n/messages.ts`.
3. The 28 `Calculator.tsx`, `SaveCalculationModal`, `RenameCalculationModal`, `PreferencesModal`.
4. 58 route files (56 calculation routes, `app/api/auth/route.ts`,
   `app/api/auth/preferences/route.ts`) + the dividend yield route test.
5. `hooks/useCalculationMutations.ts`, `hooks/useCalculator.ts`, `lib/queryFns/calculations.ts`
    - test.
6. `messages/{en,fi,sv}/validation.json` (new), `common.json`.
7. `AGENTS.md`, `docs/plans/i18n/00-epic.md`, `docs/plans/_template.md`.

## Completeness check

- `messages/messages.test.ts` passes (same arguments: every `{field}`, `{limit}`, `{max}` in `en`
  exists in `fi`/`sv`).
- Case-sensitive searches found no string literal left as a `message`, `required_error` or
  `invalid_type_error` in `schemas/index.ts`, as a `toast.*` argument in `app`, `components`,
  `hooks` or `lib`, as `NextResponse.json({ error: '…' })` in `app/api` (only test expectations),
  or as `throw new Error('…')` in `lib/queryFns` and `hooks`; `new Response(` is only in the Stripe
  webhook.
- Manual check in `fi` and `sv` (owner): one calculator per category with an empty field, a value
  beyond each limit (in a non-base unit), a cross-field error and a computed-result error; save
  beyond the free-plan limit (client and API message); rename, update, delete, import, invalid
  import.

## Acceptance criteria

- Every validation message and toast follows the selected language, API errors included
  (Decided 6); `en` messages unchanged except Decided 3.
- Lint, typecheck, format check, tests and build pass.

## Open questions

None.
