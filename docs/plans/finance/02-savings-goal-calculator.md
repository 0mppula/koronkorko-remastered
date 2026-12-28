# 02 Savings Goal Calculator

- Branch: `feature/savings-goal-calculator` (from an up-to-date `epic/super-app`, PR into it) ·
  Size: M
- Depends on: 01, [platform/06](../platform/06-split-by-area.md) · Can run alongside: aviation,
  fitness
- Status: not started

Follow "Adding a calculator" in `AGENTS.md` and the [shared design](../platform/00-epic.md). Mirror
the compound interest calculator for inputs and the running pace calculator for "solve for". `<x>`
is `savings-goal`, `<id>` is `savingsGoal`.

## Goal

How much to save per month to reach an amount, or how long it takes with what one can save.

## Decisions

- **Solve for** the payment or the time.
- **The same maths as compound interest.** Payments are spread evenly over the compounding periods,
  as `calculateCompoundInterest` does. The result, entered there, gives the goal.
- **Time is shown in whole months, rounded up**, as years and months. The goal is reached during the
  last one.
- **Already reached:** if the start grows to the goal without payments, the payment is 0 and a
  sentence says so. Never a negative payment.
- **Not reachable:** an error on the payment field.
- **Maxima:** amounts 1,000,000,000,000; rate 0 to 100%; time up to 200 years. New calculators need
  them so that no input gives `Infinity`.

## Scope

A calculator with saving, opening, sharing and report rows.

## Out of scope

- Inflation and withdrawals ([03](03-financial-plan.md)), taxes, several goals.

## Inputs and outputs

| Field                            | Type   | Notes                                                                           |
| -------------------------------- | ------ | ------------------------------------------------------------------------------- |
| `solveFor`                       | enum   | `contribution` or `time`                                                        |
| `goal`                           | money  | above 0                                                                         |
| `startingBalance`                | money  | 0 or more                                                                       |
| `contribution`                   | money  | when solving for time; else `null`                                              |
| `duration`, `durationMultiplier` | number | when solving for the payment; else `null`. The option list of compound interest |
| `contributionFrequency`          | list   | `contributionFrequencies`                                                       |
| `interestRate`                   | %      | 0 to 100                                                                        |
| `compoundFrequency`              | list   | `compoundFrequencies`                                                           |

Report: the inputs, then the payment or the time, the sum of all payments, the interest, the balance
at the end.

## Formulas

`n` compoundings and `f` payments a year, `t` years, `i = rate / 100 / n`, `g = (1 + i)^(n·t)`,
`q = f / n`.

- Payment: `(goal − start·g) / (q·(g − 1)/i)`; for `i = 0`: `(goal − start) / (f·t)`.
- Time: `t = ln((goal·i + c·q) / (start·i + c·q)) / (n·ln(1 + i))`; for `i = 0`:
  `(goal − start) / (c·f)`.

Both are the calculator's own formula (`calculateCompoundInterest`) solved for the other value. They
are derived, not taken from a source.

- Whole months: `Math.ceil(t·12 − 1e-9)`, so that exactly 12 months don't become 13.
- Use `Math.log1p` and `Math.expm1` for small rates. At 0.0001% the plain formula loses digits.

## Zod schema rules

`createSavingsGoalFormDataSchema(t)` in `schemas/finance.ts`. Hidden fields are `z.unknown()` and
are stored as `null`.

- Solving for the payment: `duration` above 0, at most 200 years after the unit.
- Solving for time, start below the goal, and both the payment and (start × rate) are 0 →
  `contribution`: "This amount never reaches the goal. Enter a larger contribution."
- Time above 200 years → `contribution`: "It would take more than 200 years. Enter a larger
  contribution."
- Values of the lists only from the lists.

## UI

- Defaults: solve for the payment, goal 20,000, start 1,000, 10 years, monthly, 5%, compounded
  monthly.
- Order: solve for, goal, start, then the visible one of payment and time, rate, compounding.
- Switching hides a field and clears its errors.

## Texts

- `calculators.savingsGoal`: "Savings Goal Calculator" · "Calculate how much to save to reach your
  goal, or how long it takes. Additionally, logged in users can save their calculations."
- `finance.savingsGoal`: "Solve for", "Contribution", "Time", "Savings goal", "Starting balance",
  "Interest rate per year", "Contribution needed", "Time needed", "Total contributions", "Total
  interest", "Balance at the end", "Your starting balance already grows to {balance}. You don't need
  to save more."
- `infoFinance.savingsGoal`: what it does, both formulas, the example of the first test case, and "A
  return is never certain. Try a lower one as well."
- Terms: fi "säästötavoite", sv "sparmål".

## Files to create or change

The list "A new calculator after platform/06" in the shared design. Also: group "Saving and
investing", the `savesCurrency` flag, this epic.

## Test cases

Computed in Python with `decimal` (50 digits) from the formulas above and fed back into the balance
formula. To 6 decimals:

| Goal, start, rate, time, payments, compounding | Payment                  |
| ---------------------------------------------- | ------------------------ |
| 20,000, 1,000, 5%, 10 years, 12, 12            | 118.191146               |
| 12,000, 0, 0%, 12 months, 12, 12               | 1,000                    |
| 50,000, 5,000, 7%, 20 years, 12, 1             | 62.306805                |
| 10,000, 0, 6%, 5 years, 4, 12                  | 429.984046               |
| 20,000, 30,000, 5%, 10 years, 12, 12           | 0, balance 49,410.284931 |

| Goal, start, rate, payment, payments, compounding | Exact months | Shown             |
| ------------------------------------------------- | ------------ | ----------------- |
| 20,000, 1,000, 5%, 150, 12, 12                    | 99.671180    | 8 years 4 months  |
| 12,000, 0, 0%, 1,000, 12, 12                      | 12           | 1 year            |
| 100, 0, 0%, 30, 12, 12                            | 3.333333     | 4 months          |
| 2,000, 1,000, 6%, 0, 12, 12                       | 138.975722   | 11 years 7 months |
| 50,000, 5,000, 7%, 100, 12, 1                     | 196.747810   | 16 years 5 months |

- **Independent check:** every payment above, put into `calculateCompoundInterest`, gives the goal
  within 0.000001.
- Schema: payment 0 with rate 0; payment 0.01 for 1,000,000; goal 0; missing visible field; hidden
  field ignored; every maximum at and beyond.

## Acceptance criteria

- The payment entered in the compound interest calculator gives the goal.
- Switching between payment and time keeps the other values and shows no old error.
- Saving, opening, sharing, renaming and deleting work, without a new Prisma model.

## Open questions

None.
