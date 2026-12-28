# 11 What free and premium include

- Branch: `feature/entitlements` (from an up-to-date `epic/super-app`, PR into it) · Size: M
- Depends on: 08 · Can run alongside: 09, 10
- Status: not started

Point 16 and the table "Free and premium" of the [shared design](00-epic.md).

## Goal

One file says what each plan includes. A user who reaches a limit learns why, and what premium adds.

## Decisions

- **Nothing that is free becomes paid** (default D3).
- **No change in Stripe** (default D2): products, prices, links and the webhook stay.
- **The server decides** about saves, aircraft and the body profile. Limits on compare, charts and
  spreadsheets live only in the browser and can be bypassed. That is accepted.
- **Only the exact plan `premium` unlocks something.**
- **When premium ends, everything stays usable.** Only creating new things stops while the user is
  at or over the free limit.
- **Offers appear only at a limit.** No banners and no locked buttons all over the page.

## Scope

The table in code, one check on the server, one in the browser, the window at the limit, the premium
window's list.

## Out of scope

- Prices, trials, a second plan, limits per month.

## Design

`constants/entitlements.ts`:

```ts
export const entitlements = {
	savedCalculationsPerCalculator: { free: 3, premium: null },
	aircraft: { free: 1, premium: null },
	bodyProfiles: { free: 1, premium: 1 },
	comparedResults: { free: 2, premium: 4 },
	chartMonths: { free: 3, premium: null },
	spreadsheetExport: { free: false, premium: true },
} as const; // null: no limit
```

`lib/entitlements.ts`, pure and tested:

- `getLimit(plan, id): number | null`
- `isAllowed(plan, id, count): boolean`: may one more be created?

`FREE_PLAN_CALCULATION_LIMIT` goes away; its uses read `entitlements`. The compound interest
spreadsheet doesn't use `spreadsheetExport`: it stays free for signed-in users.

**Server:** `createCalculation` and later profiles read `getLimit(user.plan, …)` before
`fitsWithinLimit` (04). At the limit: 400 with `{ error, code: 'limitReached' }`. The code is new,
the text stays.

**Browser:** `hooks/useEntitlements.ts` wraps the functions with the session's plan. Someone signed
out has the free limits.

**At a limit**, instead of only an error toast, `components/Modals/LimitModal.tsx` opens: what the
limit is, "Show my saved calculations" (`/my-calculations`) and "See premium" (`usePremiumModal`).
The form keeps its values. When a premium user somehow gets the code, the plain toast appears, not
the window.

**Premium window:** the list per plan becomes true again as features arrive. `plans[].features` gets
the new ids below only when the feature is released: this plan adds none.

| Id                    | Text                           | Added by    |
| --------------------- | ------------------------------ | ----------- |
| `unlimitedAircraft`   | "Any number of aircraft"       | platform/12 |
| `compareFour`         | "Compare up to 4 results"      | platform/14 |
| `allSpreadsheets`     | "Every result as spreadsheet"  | platform/15 |
| `fullProgressHistory` | "Progress charts for all time" | fitness/08  |

## Texts

In `premium`:

- `limitTitle`: "You have reached the free limit"
- `limitSavedCalculations`: "The free plan has room for {limit} saved calculations in each
  calculator. Delete one, or get premium for as many as you like."
- `showMyCalculations`: "Show my saved calculations"; `seePremium`: "See premium"

## Files to create or change

1. `constants/entitlements.ts`, `lib/entitlements.ts`, tests; remove the old constant.
2. `lib/calculations/handlers.ts`, `lib/queryFns/calculations.ts`,
   `components/Modals/SaveCalculationModal.tsx`, `ImportCalculationModal.tsx`, `/my-calculations`.
3. `hooks/useEntitlements.ts`, `components/Modals/LimitModal.tsx`,
   `hooks/useCalculationMutations.ts`.
4. Messages in every language; `AGENTS.md` (the paragraph about the free-plan limit).

## Test cases

- `isAllowed`: free with 2 saves yes, with 3 no, with 8 no; premium with 1,000 yes; plan
  `undefined`, `null`, `'FREE'`, `'PREMIUM'`: as free.
- `getLimit('premium', 'bodyProfiles')` is 1.
- The server's answer at the limit has the code and the same text as before.
- Every id in `plans[].features` has an English text.

## Acceptance criteria

- A free user saves a 4th calculation: the window opens, nothing is stored, the form is unchanged.
- A user with 8 saves whose premium ended can open, rename, change and delete all 8, and can't
  create a 9th.
- `grep -rn "plan === 'free'"` finds nothing.
- The premium window looks as before.

## Open questions

None.
