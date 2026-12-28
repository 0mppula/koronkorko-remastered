# 03 Financial Plan

- Branch: `feature/financial-plan` (from an up-to-date `epic/super-app`, PR into it) · Size: L
- Depends on: 02 · Can run alongside: aviation, fitness
- Status: not started

A calculator in the sense of the [shared design](../platform/00-epic.md). Mirror compound interest
(chart and table). `<x>` is `financial-plan`, `<id>` is `financialPlan`.

## Goal

One plan from saving to using the money: how a balance grows, what it is worth in today's money, and
how long it lasts when money is taken out.

## Decisions

- **Two phases:** saving, then using. Either may be 0 years, not both.
- **The user types every assumption.** The app suggests no return and no inflation, and never says
  that a plan is good.
- **Today's money next to every future amount**, because people overestimate amounts in 30 years.
- **Everything is monthly**, at the end of the month, with the yearly rate divided by 12. That
  equals the compound interest calculator with monthly payments and monthly compounding.
- **Savings rise once a year by a percentage** the user types. **Withdrawals are entered in today's
  money** and rise with inflation from the start of the plan, once a year.
- **A target** is optional and in today's money. The report says in which year it is reached.
- **When the money runs out**, the report names the year and month, and the balance stays 0.

## Scope

The calculator with report rows, a yearly table, a chart, saving, opening and sharing.

## Out of scope

- Taxes, pensions, random returns, several accounts, one-time payments, loans.

## Inputs

| Field                  | Limits                           | Default |
| ---------------------- | -------------------------------- | ------- |
| `startingBalance`      | 0 to 10¹²                        | 10,000  |
| `monthlyContribution`  | 0 to 10¹²                        | 500     |
| `contributionIncrease` | 0 to 100% a year                 | 2       |
| `savingYears`          | whole, 0 to 100                  | 30      |
| `savingReturn`         | −50 to 100% a year               | 6       |
| `monthlyWithdrawal`    | 0 to 10¹², today's money         | 2,000   |
| `withdrawalYears`      | whole, 0 to 100                  | 25      |
| `withdrawalReturn`     | −50 to 100% a year               | 4       |
| `inflation`            | −20 to 100% a year               | 2       |
| `target`               | optional, above 0, today's money | –       |

A note stands next to the returns: the defaults are examples, not expectations.

## Calculation

For year `y` from 0 and each month: `balance = balance·(1 + r/1200) ± amount`.

- Saving: `+ monthlyContribution·(1 + increase)^y`
- Using: `− monthlyWithdrawal·(1 + inflation)^y`, where `y` counts from the start of the plan
- Today's money at the end of year `k`: `balance / (1 + inflation)^k`

If the balance would fall below 0, that month pays only what is left. That year and month are the
result, and the balance is 0 from then on. A rest below 0.005 after the last month counts as 0, not
as "ran out". At most 200 years, so at most 2,400 steps.

If any balance passes 10¹⁵, the schema rejects the input on `savingReturn`: "The result is too
large. Lower the return or the number of years."

`calculateFinancialPlan` returns `rows` (one per year: `year`, `phase`, `paidIn`, `takenOut`,
`growth`, `balance`, `balanceToday`), `balanceAfterSaving`, `balanceAtEnd`, both in today's money,
`totalPaidIn`, `totalTakenOut`, `totalGrowth`, `runsOutAt: { year, month } | null`,
`targetReachedInYear: number | null`.

## UI

- Three groups in the form: "Saving", "Using the money", "Prices and target". With 0 years a group's
  other fields stay visible but are not required.
- Report: when the money runs out comes first, if it does. Then the rows, the chart, the yearly
  table (`ReportTable`), the notice.
- Chart: an area for the balance and a line for today's money, with a mark at the end of saving.
  Loaded on demand. A table with the same numbers is on the page, so the chart itself is
  `aria-hidden`.
- The table shows 10 years, then "Show all years".

## Texts

- `calculators.financialPlan`: "Financial Plan" · "Plan saving and using your money over many years,
  with inflation. Additionally, logged in users can save their calculations."
- Field labels as sentence-case names of the table above, for example "Yearly increase of
  contributions", "Return while saving", "Monthly withdrawal in today's money".
- `runsOut`: "The money runs out in year {year}, month {month}."; `lasts`: "The money lasts for the
  whole plan."; `targetReached`: "You reach your target in year {year}."; `targetMissed`: "The plan
  doesn't reach your target."
- `assumptionsNote`: "These returns are examples, not predictions. Real returns go up and down, and
  a bad start can make the money run out earlier."
- Terms: fi "nykyraha" (today's money), "nosto" (withdrawal); sv "dagens penningvärde", "uttag".

## Files to create or change

The list "A new calculator after platform/06" in the shared design, `savesCurrency`,
`lib/calculators/finance.ts` if platform/14 is merged, `components/Report/` for the shared chart
parts if they can be reused from `BreakdownChart.tsx` without changing it.

## Test cases

Computed in Python with `decimal`, month by month:

| Case                                                                      | Expected                                                                                                                           |
| ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| the defaults                                                              | year 1: 16,784.559305, in today's money 16,455.450299; year 30: 683,431.314649, today 377,302.533435; runs out in year 50, month 3 |
| 10,000 and 500 a month, 30 years, 6%, no increase, inflation 0            | 562,483.273349, the same as the compound interest calculator                                                                       |
| 0 start, 100 a month for 1 year, then 100 a month for 1 year, all rates 0 | 1,200, then 0; doesn't run out                                                                                                     |
| the same with 200 a month                                                 | runs out in year 2, month 7                                                                                                        |

- In every row: `balance = previous + paidIn − takenOut + growth`.
- Phases of 0 years; target reached in year 1, at the end, never; −50% return; 100% for 100 years is
  rejected.

## Acceptance criteria

- The first two cases on the page.
- No sentence recommends anything.
- Typing in the form with 200 years stays smooth; the report appears at once.
- The table is readable at 320 px by scrolling sideways, with the year fixed.

## Open questions

None.
