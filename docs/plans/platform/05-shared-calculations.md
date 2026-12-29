# 05 Shared collection and report rows

- Branch: `feature/shared-calculations` (from an up-to-date `epic/super-app`, PR into it) · Size: M
- Depends on: 04 · Can run alongside: 03
- Status: done. The step for the owner below is open

Points 5, 9, 10 and 11 of the [shared design](00-epic.md). The user sees no difference yet; every
new calculator builds on it.

## Goal

A new calculator needs no database model, no route file and no API constant: one line in the
registry is enough. Its report is a list of rows that later features can compare, print and export.

## Decisions

- **New calculators share one collection**, told apart by `calculator`. The 28 existing ones keep
  their own.
- **A missing value opens as empty, never as the default.** Otherwise a field the user left empty
  would silently get a number and change the result.
- **`Json` data has no shape in the database**, so the zod schema is the only check. A `Date` inside
  it would be stored as `{}` without an error; dates are strings.
- **Numbers come back rounded to 16 digits** (30.416666666666668 as 30.41666666666667), as in the
  older models. A select with such values saves a text id, because the number would no longer be in
  its list.
- **Report rows start here for new calculators.** The existing reports are converted in
  [13](13-report-rows.md).

## Scope

The model and store, opening saved data, the row types and component, and the recipe in the
documentation.

## Out of scope

- Any new calculator. The first is
  [everyday/01](../everyday/01-category-and-percentage-calculator.md).
- Filling in `currency`: [finance/01](../finance/01-saved-currency.md).

## Data model

```prisma
// Calculators without a model of their own. formData is checked by the calculator's zod schema.
model Calculation {
  id         String   @id @default(auto()) @map("_id") @db.ObjectId
  userId     String   @db.ObjectId
  calculator String
  name       String
  formData   Json
  currency   String?
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, calculator])
}
```

`User` gets `Calculations Calculation[]`.

**Store:** `createSharedStore<TFormData extends Prisma.InputJsonObject>(calculator: CalculatorId)`
in `lib/calculations/stores.ts`, with the same six methods as `createModelStore`. Every `where`
holds `userId` **and** `calculator`, and `create` sets both itself. Both kinds of store are the same
code, `createStore(delegate, scope)`: the scope goes into every query and new record, `{ calculator }`
here and nothing for the older models. In the registry:
`loan: sharedEntry('loan', parseWith(createLoanFormDataSchema))`.

## Opening saved data

`withMissingInputs(formData, defaultValues)` in `lib/savedInputs.ts` returns the saved values with
the keys in the order of `defaultValues`. A top-level key that is missing or `undefined` becomes
`null`. Keys that `defaultValues` doesn't have are kept at the end. Rows are not changed.

`hooks/useCalculator.ts` uses it in two places:

- `handleImport`: for the form, the report and the active calculation.
- `handleSaveUpdateStart`: for the saved side of the comparison. Without it, a missing key and an
  empty field look different and every "Save" sends an update.

For the older calculators, two things about "Save" right after the first save:

- Compound interest, present value, enterprise value and dividend yield sent the same data once more,
  because the saved keys came back in another order. Now they send nothing.
- An optional field that was typed into and emptied still sends the same data once more, in new
  calculators too: the form holds an empty text, the saved record has no value.

## Report rows

`types/report.ts`:

```ts
export interface ReportRow {
	id: string; // stable and never shown; lines up rows when results are compared
	label: string;
	value: string; // exactly as shown
	number?: number; // the value behind it in the shown unit or currency, for spreadsheets
	startsGroup?: boolean; // a divider above this row
	fullWidth?: boolean; // the whole line on wide screens
}

export interface ReportTable {
	id: string;
	title: string;
	columns: { id: string; label: string }[];
	rows: { id: string; cells: { value: string; number?: number }[] }[];
}
```

- `components/Report/ReportRows.tsx` takes `rows` and renders `ReportDivider` and `ReportGroup`. The
  first row never gets a divider.
- A calculator's rows come from a pure function `get<X>Rows(report, { t, units, currency })` in
  `lib/reportRows/<area>.ts`. The component passes the translator in, because `lib/` doesn't call
  next-intl.

## Files to create or change

1. `prisma/schema.prisma`, then `npx prisma generate`.
2. `lib/calculations/stores.ts` (`createSharedStore`), `lib/calculations/registry.ts`
   (`sharedEntry`), with tests. `registry.test.ts` expects a model of its own for every calculator;
   let it accept the shared collection too.
3. `types/calculations.ts`: add `SavedCalculation` to the `CalculationType` union once, so that new
   calculators never edit it.
4. `lib/savedInputs.ts` with test; `hooks/useCalculator.ts`.
5. `types/report.ts`, `components/Report/ReportRows.tsx`.
6. `AGENTS.md`: rewrite "Adding a calculator" for the shared collection. Steps 1 and 7 (model, API
   constants) go away, step 9 becomes the registry entry, `Report.tsx` uses `ReportRows`. State that
   existing calculators use `modelEntry` and new ones `sharedEntry`. Add the pitfalls about dates
   and about `== null` (a missing optional value is absent in this collection, not `null`).
7. `docs/adding-a-calculator.md` and `docs/plans/_template.md`: the same recipe and file list.

No new texts.

## Test cases

`createSharedStore('markup')` with a mocked delegate:

- `count` and `findMany` filter by `{ userId, calculator: 'markup' }`; `update` and `remove` add the
  `id`.
- `findOldestIds(userId, 2)` orders by `createdAt`, then `id`, and takes 2.
- `create` with `{ price: 1, fee: null }` stores `{ price: 1 }`.

`withMissingInputs` with the defaults `{ amount: 1000, rate: 5, fee: null }`:

| Saved                              | Result                                        |
| ---------------------------------- | --------------------------------------------- |
| `{ rate: 3, amount: 200 }`         | `{ amount: 200, rate: 3, fee: null }`         |
| `{ amount: 200 }`                  | `{ amount: 200, rate: null, fee: null }`      |
| `{ amount: 0, rate: 0, fee: 0 }`   | unchanged                                     |
| `{ amount: 1, rate: 1, old: 'x' }` | `{ amount: 1, rate: 1, fee: null, old: 'x' }` |

Compare the results with `JSON.stringify`, so that the order counts.

## Acceptance criteria

- With a made-up calculator that is **not committed**: save with an empty optional field, reload,
  open. The field is empty. Saving again without a change sends no request. Its data can't be read
  through another calculator's address.
- Leaving out its registry entry is a type error.
- The 28 existing calculators open, save and update as before.
- `git diff` contains no made-up calculator.

## Manual steps for the owner

MongoDB creates the collection with the first save, so everything works without a database change.
The index makes reading faster once there are many records: run `npx prisma db push` yourself when
it suits you, and read what it announces before you confirm.

## Open questions

None.
