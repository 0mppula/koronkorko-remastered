# 04 One save API for every calculator

- Branch: `chore/generic-save-api` (from an up-to-date `epic/super-app`, PR into it) · Size: L
- Depends on: 02 · Can run alongside: 03
- Status: done. The steps for the owner below are open

Points 1 to 8 of the [shared design](00-epic.md). The addresses and the stored data stay the same.

## Goal

Two route files serve all 28 calculators instead of 56. The free limit can no longer be passed by
saving several times at once, and a request without a valid user never reaches the database.

## Decisions

- **The 28 Prisma models and their data stay.** No migration.
- **The free limit is strict.** Before, requests that arrived together could all pass the count (27
  of 56 rounds kept more than 3). The rule below never kept more than 3 in 759 rounds of 2 to 8
  simultaneous saves against a real MongoDB, nor in 308 rounds with the finished code on two
  servers. On a very slow database it can refuse one save too many; the user can save again.
- **Only the exact plan `premium` is unlimited.** Before, a missing plan would also have been.
- **A missing, malformed or foreign id gives 404**, so the answer doesn't reveal which it was.
  Before, it was 500.
- **Prisma drops undefined filters.** A session without a user id would have read every user's
  records. The handler therefore requires a 24-character hex id.

## Scope

The save API, its types on the client, tests, and the parts of the documentation that describe route
files.

## Out of scope

- The shared collection for new calculators: [05](05-shared-calculations.md).
- `/api/auth/*` and the Stripe webhook.
- Records that lack a required field. Prisma can't read them, so the list fails, as today. No
  required field was added to a saved type since the renames of June 2024.

## Design

### `lib/api/handleRequest.ts`

```ts
handleRequest(run: (context: { user: { id: string; plan?: Plan }; t: ValidationTranslator }) => Promise<Response>): Promise<Response>
readJsonBody(req: Request): Promise<Record<string, unknown>>
errorResponse(error: string, status: number): Response
notFoundResponse(): Response // 404 with an empty body
isRecordId(id: unknown): id is string // 24 hex characters
```

| Situation                                       | Answer                                  |
| ----------------------------------------------- | --------------------------------------- |
| No session, or a user id that isn't a record id | 401 `notAuthorized`                     |
| Body is not a JSON object                       | 400 `invalidRequestBody`                |
| Body above 64 KB, counted in bytes              | 413 `invalidRequestBody`                |
| `ZodError`                                      | 400 with the message of the first issue |
| Prisma error `P2025` (record not found)         | 404, empty                              |
| Anything else                                   | 500 `somethingWentWrong`                |

All messages exist already in `validation`.

### `lib/api/fitsWithinLimit.ts`

```ts
fitsWithinLimit(id: string, limit: number, findOldestIds: (take: number) => Promise<string[]>): Promise<boolean>
```

Called after saving, up to 4 times with 50 ms in between. It reads the oldest `limit + 1` ids, by
`createdAt` and then `id`:

1. At most `limit` ids: `true`.
2. The new id is not among the first `limit`: `false`.
3. Otherwise a newer record is still being removed: wait and look again. After the 4th look:
   `false`.

On `false` the caller deletes the record it just created, and no other. The `id` in the order
matters: without it, two records of the same millisecond can both be refused. Profiles (12) use the
same function.

### `lib/calculations/`

- **`stores.ts`**: `CalculationStore<TFormData>` with `count`, `findMany`, `findOldestIds`,
  `create`, `update` and `remove`, each taking `userId` first. `createModelStore(delegate)` builds
  one from a Prisma model. A union of 28 Prisma delegates can't be called, so the parameter is a
  structural type, `CalculationDelegate<TFormData>`, with only the calls the store makes; every
  delegate fits it without a cast.
- `toStoredFormData(formData)` leaves out `null`, `undefined` and `rowId`, also inside rows. Both
  `create` and `update` use it.
- **`registry.ts`**: `Record<CalculatorId, CalculationRegistryEntry>`, for example
  `crosswind: modelEntry(db.crosswindCalculation, parseInBaseUnits(createCrosswindFormDataSchema))`.
  `parseWith` is for schemas that take only `t`, `parseInBaseUnits` for those that take units. A
  missing calculator, or a schema that doesn't fit its model, is a type error.
- `getCalculationEntry(collection)` searches the `calculators` list. Never use the text from the
  address as an object key (`constructor`, `__proto__`).
- **`handlers.ts`**: `listCalculations`, `createCalculation`, `updateCalculation`,
  `deleteCalculation`. Order: known calculator (else 404), signed in, body, zod, limit, save. In an
  update, `formData` and `name` are each optional and `formData` replaces the old one completely.

### Routes

`app/api/[calculations]/route.ts` (`POST`, `GET`) and `app/api/[calculations]/[id]/route.ts` (`PUT`,
`DELETE`) await `params` and call the handler. Fixed routes such as `/api/auth` win over them.

### What changes for a client

- Malformed JSON gives 400 instead of a bare 500, a body above 64 KB gives 413, and wrong ids give
  404 instead of 500.
- Unknown names under `/api` give an empty 404 instead of the 404 page. With an id behind them,
  `GET` gives 405, because that route only has `PUT` and `DELETE`.
- An update with an empty name or with `formData: null` gives 400. The old code ignored both and
  answered 200. The app never sends them.
- Values are checked before the limit. Someone at the limit who also has a wrong value sees the
  message about the value.
- When a value is cleared, four calculators stored `null` (time-speed-distance, glide distance,
  descent planning, running pace); now the key is left out. Prisma reads both as `null`.

Apart from this list, 3,089 requests to all 28 calculators got the same answers from the old and the
new code and left the same data, and each version could open and change what the other had saved.

## Files to create or change

1. `constants/calculators.ts`: `CalculatorId`. `constants/api.ts`: `CalculationsCollection`,
   `CalculationsApiUrl`, `getCalculationsQueryKey(id)`, `getCalculationsApiUrl(id)`, derived from
   the `calculators` list. Remove the arrays `API_URLS` and `QUERY_KEYS`; keep the single constants.
2. `hooks/useCalculator.ts`, `hooks/useCalculationMutations.ts`, `lib/queryFns/calculations.ts`: the
   two new types.
3. `types/calculations.ts`: `SavedCalculation<TFormData = unknown>` (extends `IHasFormDataAndName`,
   with `userId`, `createdAt`, `updatedAt`).
4. `lib/api/handleRequest.ts` and `lib/api/fitsWithinLimit.ts`, with tests.
5. `lib/calculations/stores.ts`, `registry.ts`, `handlers.ts`, with tests.
6. The two route files, with tests.
7. Delete the 28 folders `app/api/*-calculations/`. Move the tests of
   `dividend-yield-calculations/route.test.ts` first. `.next` can stay: `npm run typecheck` writes
   the route types again.
8. `AGENTS.md`: the structure; steps 7 and 9 of "Adding a calculator" (one registry entry instead of
   route files); step 3 and the sentence about `rowId` in "Adding an aviation calculator"; the
   pitfall about `?? undefined`; the free limit and the route handlers under "Conventions"; the path
   of the route test. `docs/adding-a-calculator.md` and `docs/plans/_template.md`: the same parts.

Commits: 1 to 3, 4 and 5, 6 and 7, 8. Every one passes the checks.

## Test cases

Limit, with the database mocked in memory. The mock sets `createdAt` and `id` before the insert, as
Prisma does, and returns equal records in a changing order:

| Saved before | Requests                                      | Expected                                       |
| ------------ | --------------------------------------------- | ---------------------------------------------- |
| 2            | 2 at once                                     | one 200, one 400, 3 stored                     |
| 2            | 2 at once in the same millisecond             | one 200, one 400, 3 stored                     |
| 2            | 2, the one with the earlier time arrives last | the late one 400, the other 200, 3 stored      |
| 1            | 2 at once                                     | two 200, 3 stored                              |
| 3            | 1 with an unknown plan                        | 400                                            |
| 3            | 1 with premium                                | 200, 4 stored                                  |
| 8            | 1 (premium has ended)                         | 400, 8 stored: older records are never deleted |

The first case replaces the `BUG:` test of the old route.

- User id `undefined`, `''`, `'user1'` and 25 characters: 401 for `GET` and `POST`, nothing stored.
- Another user's id in `PUT` and `DELETE`: 404. The `where` always holds the session's user id.
- Bodies `''`, `{`, `5`, `null`, `[]`: 400. Above 65,536 bytes, also with two-byte letters: 413.
- Collections `foo`, `crosswind`, `crosswind-calculator`, `constructor`, `__proto__`, `''`: 404.
- Every calculator in the list reads only its own collection (`it.each(calculators)`), so a new
  calculator is covered automatically.
- An update without `formData` doesn't touch it. An update with a cleared optional value removes the
  key. `rowId` is never stored.
- The three language tests of the old route file.

## Acceptance criteria

- `app/api` has no `*-calculations` folder.
- For each area: save, rename, change, clear an optional value, open and delete work as before.
- A calculation saved before this change opens with the same values.
- The free plan stops at 3 saves with the same message.
- `/api/auth/session` and `/api/webhooks/stripe` still reach their own files.

## Manual steps for the owner

First find out which database the Vercel preview uses. If it is the production database, use only
your own account for the check. On the preview: open one old calculation per area, change it, save
it and open it again.

## How to roll back

Revert the merge commit. The old routes can read everything the new ones stored.

## Open questions

None.
