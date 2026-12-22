# 09 Validation Messages and Toasts

Branch: `feature/i18n-validation-and-toasts` (from an up-to-date `epic/i18n`, after 05–08). Last,
because it changes the schemas every calculator uses and depends on open question 6 in
`00-epic.md`.

## Goal

Translate every validation message (client forms and API responses) and every toast.

## Strings and sources

| Source                                                                                                                                                                                             | Strings                                                                                                                                                                                                                              | Runs on           |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------- |
| `schemas/index.ts` helpers (`numberFieldSchema`, `positiveNumberFieldSchema`, `greaterThanZeroNumberFieldSchema`, `positiveNumberFieldSchemaWithMax`, `createUnitLimits`, `unitNumberFieldSchema`) | required, invalid type, negative, greater than, "cannot be greater than {limit}" with the limit formatted in the user's unit and rounded inwards                                                                                     | client and server |
| `schemas/index.ts` per-calculator messages and `superRefine` cross-field checks                                                                                                                    | ~50+ distinct messages (e.g. "Name cannot be empty", "Dew point cannot be higher than the temperature", "Gust speed must be greater than wind speed", computed-result limits on `solveFor`/`elevation`)                              | client and server |
| `schemas/index.ts` enum `errorMap`s                                                                                                                                                                | "Invalid theme", "Invalid currency", "Invalid language" (01), "Fuel type must be AVGAS or Jet A", ...                                                                                                                                | client and server |
| `app/api/**/route.ts` (every calculation route, preferences route)                                                                                                                                 | "Not Authorized" (401), "You have reached the maximum number of calculations allowed for your plan." (403), "Something went wrong" (500), first zod issue (400)                                                                      | server            |
| `lib/queryFns/calculations.ts` (`checkCalculationLimit`)                                                                                                                                           | the same free-plan limit message on the client                                                                                                                                                                                       | client            |
| `hooks/useCalculationMutations.ts`                                                                                                                                                                 | "Calculation created/deleted/renamed/updated", four "Something went wrong while … your calculation…" fallbacks; shows `err.response.data.error` when present                                                                         | client            |
| `hooks/useCalculator.ts`                                                                                                                                                                           | "Calculator cleared", "Calculation updated", "Invalid field values", "Please login to save calculation", "Calculation closed", `` `${name} imported` ``, `` `${name} has invalid values…` ``, "Please login to import a calculation" | client            |
| Other toasts (preferences, login, export) moved in 02, 03 and 05                                                                                                                                   | —                                                                                                                                                                                                                                    | client            |

Field names inside messages ("Wind speed", "QNH") are part of each message; messages are whole
sentences per key, not built from a translated field name plus a translated predicate (word order
and Finnish cases differ).

## Approach

Depends on open question 6 in `00-epic.md`:

- **(a) Schema factories take a translate function** (`create<X>FormDataSchema(units, t)`, like
  `units` today; plain schemas get a factory too). Client forms pass `useTranslations('validation')`
  inside the existing `useMemo` (`[units, t]`). API routes build `t` with `getTranslations({ locale,
namespace: 'validation' })` from the locale cookie (axios sends it on same-origin requests), so the
  400 message is already translated and `useCalculationMutations` shows it unchanged. The fixed API
  strings (401, 403, 500) use the same `t`.
- **(b) Message keys with parameters:** schemas keep one shape and put a key plus values in the
  issue (e.g. `params` of a custom issue, or an encoded message); `FormMessage` and the toast
  translate them. API returns `{ error, errorKey, errorValues }`.
- **(c) Client only:** forms translate, API messages stay English.

Common to all options:

- Limits in messages keep today's rounding (inwards, in the user's unit, `getUnitFractionDigits`);
  only the sentence around them changes. Number format follows open question 2.
- `toast` strings move to `common` keys; `` `${name} imported` `` becomes an ICU argument (`{name}`,
  user text, not translated).
- The `stable reference` rule for `unitFields`/`getUnitContext` (AGENTS.md) also applies to `t`
  passed to schema factories: memoize the schema on `[units, t]`.

## Tests

- `schemas/index.test.ts` (~200 English message assertions) keeps passing in English: tests build
  the English `t` from `messages/en/validation.json` (with (a)) or assert keys and values (with
  (b)). Add per helper one `fi` case to show the limit and unit are inserted correctly (expected
  text taken from the reviewed `fi` messages, not from running the code).
- Route tests (`app/api/dividend-yield-calculations/route.test.ts` pattern): with (a), one test
  that a `fi` cookie returns a Finnish 400 message and an invalid cookie returns English.
- `lib/queryFns/calculations.test.ts`: limit message from messages.
- `messages/messages.test.ts` covers the new namespace.

## Files to create or change

1. `schemas/index.ts` + test.
2. Every `Calculator.tsx` (schema `useMemo`), every `app/api/**/route.ts`, `lib/queryFns/calculations.ts`.
3. `hooks/useCalculationMutations.ts`, `hooks/useCalculator.ts`.
4. `messages/{en,fi,sv}/validation.json`, `common.json`.
5. `AGENTS.md`: schema factories take `t` (or the chosen pattern); conventions for new messages.
6. `docs/plans/i18n/00-epic.md` checklist.

## Completeness check

- `messages/messages.test.ts` passes (same arguments: every `{limit}`, `{max}` in `en` exists in
  `fi`/`sv`).
- No string literal left as a `message`, `required_error`, `invalid_type_error`, `errorMap` result,
  `ctx.addIssue` message, `toast.*` argument or `NextResponse.json({ error: '…' })` in the touched
  files (search for these patterns).
- Manual check in `fi` and `sv`: one calculator per category with an empty field, a value beyond
  each limit (in a non-base unit), a cross-field error and a computed-result error; save beyond the
  free-plan limit (client and API message); rename, update, delete, import, invalid import.

## Acceptance criteria

- Every validation message and toast follows the selected language; API errors as decided in open
  question 6; `en` messages unchanged.
- Lint, typecheck, format check and tests pass.

## Open questions

Open question 6 in `00-epic.md` must be decided before this PR starts.
