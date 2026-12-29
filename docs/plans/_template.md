# NN <Name> Calculator

Branch: `feature/<kebab-case>` (from an up-to-date `master`).

Follow "Adding a calculator" (and "Adding an aviation calculator" or "Adding a fitness calculator")
in `AGENTS.md`. This plan only lists what is specific to this calculator; conventions are as in
<closest existing plan>. `<x>` is the kebab-case name (URLs, folders), `<id>` the camelCase id
(messages, `constants/calculators.ts`, variables).

## Goal

<What the calculator computes from what, in one or two sentences. Which existing unit preferences
it uses, or which new one it adds.>

## Decisions

<The answers to the domain and design questions, one bullet each.>

- **<Topic>:** <decision>.
- **Limits (base units):** <field> <min> to <max>, ... **Computed results** must stay within
  <limits>, rejected on `<field>` (a field always involved).
- **Rules of thumb** (`Info.tsx` only, from sources actually opened): <rule, source, page>.
- **Terminology:** <main terms in every language; aviation: official terms, a source only if
  opened>. They go into `docs/glossary/`.

## Scope

- Full-stack calculator (registry entry, save, rename, update, import, delete, free-plan limit,
  report rows, tests).

## Out of scope

- <...>

## Inputs and outputs (base units)

| Field             | Base unit | Preference | Notes |
| ----------------- | --------- | ---------- | ----- |
| `<field>` (input) |           |            |       |
| report `<field>`  |           |            |       |

`<id>UnitFields`: `{ <field>: '<quantity>' }`.

## Formulas

Sources: <title (document number)>, chapter, page, quoted text and worked example. Mark any source
that was not opened as **not opened** and don't rely on it.

- `<output> = <formula>` (base units).

## Zod schema rules (`schemas/<category>.ts`)

- `create<X>FormDataSchema(units, t)` (`(t)` without unit fields): <field> (`unitNumberFieldSchema`,
  `min`, `max`), optional fields, enums (options in `constants/data.ts`, messages).
- Cross-field (`superRefine`), each only when the involved fields passed their own checks:
    - <condition> → path `<field>`, `"<message>"`.
    - computed results (run `calculate<X>` on the base values, same tolerance as the unit limits):
      only the first exceeded one, path `<field>`, `"<message>"`.
- `.transform`: <hidden fields set to `null`>. Empty values are left out of the stored data.
- Messages in the user's unit, rounded inwards: e.g. `"<message>"`. Field names go in
  `validation.<id>.fields`, whole-sentence messages in `validation.<id>` of
  `messages/<locale>/validation.json`; generic predicates use `validation.generic`.

## UI

- `Calculator.tsx`: defaults (base units) `{ ... }` (<source>), a value for every required field, also
  the hidden ones. Inputs: <label> (<unit symbol>,
  `min0={false}` if negative allowed, optional/placeholder). Options: values in `constants/data.ts`,
  labels in `<category>.options.<list>.<value>`.
- `get<X>Rows`: inputs, then the outputs with `startsGroup` on the first: <row ids, formats, texts
  for missing values>. `Report.tsx`: `<ReportRows />`, then
  `<CalculatorDisclaimer category="<category>" />`.
- `Info.tsx` (texts in `messages/<locale>/info<Category>.json` under `<id>`): <formula, examples,
  applicability>, `<p>{tCommon('disclaimers.<category>')}</p>`, `ReportSource` to <page>.

## Files to create or change

Saved calculations go in the shared collection: no Prisma model, route file or API constant.

1. `schemas/<category>.ts` + test; `messages/<locale>/validation.json` (field names and messages).
2. `types/calculations.ts`: `I<X>FormData`, `<X>ReportProps`,
   `<X>Calculation = SavedCalculation<I<X>FormData>`.
3. `lib/calculatorFns/<category>.ts` + test: `calculate<X>`.
4. `constants/calculators.ts`: `{ id: '<id>', url: '<x>-calculator', category: '<category>' }`
   (`id` is the url without `-calculator` in camelCase); `"name": "<Name> Calculator"` and
   `"description": "<...> Additionally, logged in users can save their calculations."` under
   `<id>` in `messages/<locale>/calculators.json`.
5. `lib/calculations/registry.ts`:
   `<id>: sharedEntry('<id>', parseInBaseUnits(create<X>FormDataSchema))` (`parseWith` without unit
   fields; `{ consent: 'body' }` as third argument for health-related values).
6. `lib/reportRows/<category>.ts` + test: `get<X>Rows`.
7. `app/[locale]/(calculators)/(<category>)/<x>-calculator/`: `page.tsx`, `Calculator.tsx`,
   `Report.tsx`, `Info.tsx`; texts under `<id>` in `messages/<locale>/<category>.json` and `info<Category>.json`.
8. (Select or radio options) `constants/data.ts` values, labels in
   `messages/<locale>/<category>.json` (`options.<list>`), the list in the
   `<category> option messages` test in `lib/utils.test.ts`.
9. (New unit quantity) `lib/units.ts` + test, Prisma `unitPreferences`,
   `createUnitPreferencesSchema` (`validation.preferences.invalidUnit.<quantity>`),
   `messages/<locale>/units.json` ("Adding an aviation calculator" step 2).
10. `README.md` entry; epic/status file (mark NN done).

## Test cases

`calculate<X>` (`toBeCloseTo(x, <digits>)`):

| <Inputs> | <Outputs> | Source |
| -------- | --------- | ------ |
|          |           |        |

- Expected values come from the sources above or exact derivations, computed in a standalone
  script (e.g. Python `decimal`), never by running `calculate<X>`; name the method in a comment.
- Where a source rounds intermediate steps: assert the exact value and that it is within <n> % of
  the source's figure, with a comment why.
- Independent verification method: <inverse formula, feeding results back, vector addition, ...>.
- Units: <values in non-base units through `formDataToBaseUnits`>.

Schema: valid input; missing fields; each limit at and beyond (messages in at least one non-base
unit); cross-field and computed-result limits at and beyond; no cross-field message when a field
already failed; numeric strings coerced; `BUG:` cases where applicable.

Rows (English messages): ids, labels and shown texts in order for one realistic report; <optional
values missing; a non-base unit>.

## Acceptance criteria

- `/<x>-calculator` appears in its category section, the category filter and search.
- Results match the source examples in every unit; storage uses base units.
- Save, rename, update, import, delete and free-plan limit work. Disclaimer present.
- An optional field that was saved empty opens empty, and saving again sends no request.
- Form, validation messages, report, Info page and page title in every language; `en` unchanged.
- Lint, typecheck, format check and tests pass.

## Open questions

None at the moment.
