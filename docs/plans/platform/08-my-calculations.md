# 08 My calculations

- Branch: `feature/my-calculations` (from an up-to-date `epic/super-app`, PR into it) · Size: L
- Depends on: 05, 07, [i18n/11](../i18n/11-language-urls.md) · Can run alongside: nothing (changes
  `useCalculator`)
- Status: not started

Points 9 and 12 of the [shared design](00-epic.md). Mirrors the window "Import Calculation"
(`components/Modals/ImportCalculationModal.tsx`), which stays.

## Goal

One page shows everything a user has saved in all areas. From there each calculation opens in its
calculator, can be renamed, copied and deleted.

## Decisions

- **A plain list, newest change first**, with search and an area filter. No folders and no mixed
  dashboard (default D7).
- **Opening goes through the address** `/<calculator>?calculation=<id>`. The id is looked up only in
  the signed-in user's own list. The parameter is removed after reading.
- **The word "Import" becomes "Open"** in the UI. The user opens their own calculation; nothing is
  imported.
- **Copying counts as a new save** and has the same limit.
- **Two cache bugs are fixed first** (below), because this page shows the same data in a second
  place.

## Scope

The page, its API, `openInputs` and `fillInputs` in `useCalculator`, the two bugs.

## Out of scope

- Comparing (14), deleting several at once, showing the result in the list.

## The two bugs in `hooks/useCalculationMutations.ts`

1. Renaming and updating change the cached array in place (`old.splice(...)`, then `return old`).
   React Query sees the same array and doesn't always show the change, and a later failure can't
   restore it. If the record isn't in the list, `findIndex` gives -1 and `splice(-1, 1, …)` replaces
   the **last** record. Fix: `old.map(record => record.id === id ? updated : record)`.
2. After a failed rename or update, `setActiveCalculation(context?.uneditedCalculation || null)`
   closes the calculation when the list wasn't loaded. Fix: keep the calculation that was active
   before.

Write a failing test for each first. For that, move the list changes into pure functions in
`lib/calculationCache.ts` (`replaceCalculation`, `removeCalculation`).

## API

`GET /api/calculations` through `handleRequest`: every calculation of the user as
`{ id, calculator, name, updatedAt }[]`, newest change first, without `formData`.

- It asks the 28 models and the shared collection in parallel, each with `select`. Selecting without
  `formData` also works for records whose data Prisma can't read.
- A collection that fails is left out and named in `failed: CalculatorId[]`; the page then shows a
  line. One bad collection must not hide the rest.
- The store gets a seventh method, `findSummaries(userId)`.

Renaming, deleting and copying use the existing addresses. Copying reads the calculator's list,
finds the record and posts it with the new name.

## `useCalculator`

```ts
// All inputs in base units, then calculate. With `calculation` it becomes the active one,
// without it the active one is closed. Returns whether the values are valid.
openInputs(formData: unknown, options?: { calculation?: TCalculation }): Promise<boolean>
// Some inputs in base units on top of what the form shows. No calculation, the report is cleared.
fillInputs(values: Partial<TFormData>): Promise<boolean>
```

- `handleImport` becomes a call of `openInputs(calculation.formData, { calculation })`.
- `openInputs` goes through `withMissingInputs` (05), sets the form, validates, and calculates from
  the **validated** values, not from the raw ones.
- With invalid values the form shows its field errors, as today.
- `fillInputs` keeps the exact base values of the untouched fields (`unitFormValuesRef`).

**Reading the address:** in an effect, from `window.location.search`, once the session is known.
Signed out: the toast "Please log in to open a calculation". An id that isn't in the user's list:
"This calculation could not be found." Then `history.replaceState` removes the parameter.

## UI: `/my-calculations`

- In the account menu, above "Account". Signed out: one line and a sign-in button.
- Per row: name (a link that opens it), calculator, area, date of the last change, and a menu with
  Rename, Make a copy, Delete.
- Deleting asks first. Today's window deletes at once; here the list is long and a slip is likelier.
- Search matches the name and the calculator name in the current language, without case and accents
  (as `lib/filterCalculators.ts` does).
- Empty: "You haven't saved anything yet." with a link to the calculators. No match: "Nothing
  matches your search."
- A calculator at the free limit shows "3 of 3 saved" for free users.
- More than 100 rows: show 100 and a "Show more" button.
- At 320 px each row becomes two lines; the menu button stays on the first.

## Texts

New namespace `myCalculations`: "My calculations", "Search by name", "All areas", "Last changed
{date}", "Rename", "Make a copy", "Copy of {name}", "Delete {name}?", "This can't be undone.", "Show
more", "{count} of {limit} saved", "Some calculations could not be loaded. Please try again later."
and the texts above. The date is written with `Intl.DateTimeFormat` in the page's language.

In `common`, "Import calculation" becomes "Open calculation", "Import {name}" becomes "Open {name}",
"{name} imported" becomes "{name} opened", and so on. The keys stay.

"Copy of {name}" is cut to 30 characters, the maximum length of a name.

## Files to create or change

1. `lib/calculationCache.ts` with tests; `hooks/useCalculationMutations.ts`.
2. `hooks/useCalculator.ts`.
3. `lib/calculations/stores.ts` (`findSummaries`), `app/api/calculations/route.ts`, with tests.
4. `lib/queryFns/calculations.ts` (`getCalculationSummaries`), a query key in `constants/api.ts`.
   Saving, renaming, updating and deleting also invalidate it.
5. `lib/filterCalculations.ts` (search, area, sort) with tests.
6. `app/[locale]/my-calculations/page.tsx` and its client component.
7. `components/Nav/UserAccountNav.tsx`; messages in every language.

Commits: bugs; `useCalculator`; API; page.

## Test cases

- `replaceCalculation` with an id that isn't in the list returns an equal list. With a known id it
  returns a new array and doesn't touch the old one.
- `GET /api/calculations`: records of two models and the shared collection in one list, newest
  first; no `formData`; another user's records never; one model throws: the others are there and
  `failed` names it.
- Filter: "wind" finds a calculation named "Monday" of the crosswind calculator; `paa` finds
  "Pääoma".
- The copy of a calculation with a 30-character name has at most 30 characters.

## Acceptance criteria

- Open one calculation per area from the page. The result is the same as when opened in the
  calculator.
- Change the units, open again: the same physical values.
- Someone else's id in the address shows "could not be found" and opens nothing.
- Rename while offline: the old name comes back and the calculation stays open.
- A free user at the limit who makes a copy gets the message about the limit.

## Manual steps for the owner

None.

## Open questions

None.
