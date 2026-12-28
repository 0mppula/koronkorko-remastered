# 04 Loan Calculator

- Branch: `feature/loan-calculator` (from an up-to-date `epic/super-app`, PR into it) · Size: L
- Depends on: 01, [platform/06](../platform/06-split-by-area.md) · Can run alongside: 03, aviation,
  fitness
- Status: not started

A calculator in the sense of the [shared design](../platform/00-epic.md). Mirror compound interest
(chart and table). `<x>` is `loan`, `<id>` is `loan`.

## Goal

What a loan costs per month and in total, and how the debt goes down.

## Decisions

- **Two ways to pay back:** equal payments (annuity) and equal principal. Both are common in the
  Nordic countries.
- **Monthly payments, interest rate per year divided by 12.** The Info page says that a bank may
  count days instead.
- **A monthly fee is optional** and is shown separately, because it changes what the loan costs.
- **No effective annual rate.** Its legal definition has rules on fees and days that this calculator
  doesn't follow.
- **No national rules** such as lending limits or tax deductions.
- **The last payment settles the rest**, so the balance ends at exactly 0.

## Scope

The calculator with report rows, a schedule per month and year, a chart, saving, opening and
sharing.

## Out of scope

- Extra payments ([05](05-loan-extra-payments.md)), changing rates, interest-only periods, comparing
  offers of real banks.

## Inputs

| Field                            | Limits                              | Default         |
| -------------------------------- | ----------------------------------- | --------------- |
| `amount`                         | above 0, up to 10¹²                 | 200,000         |
| `interestRate`                   | 0 to 100% a year                    | 4               |
| `duration`, `durationMultiplier` | 1 month to 50 years, whole months   | 25 years        |
| `repayment`                      | `equalPayments` or `equalPrincipal` | `equalPayments` |
| `monthlyFee`                     | optional, 0 to 10¹²                 | –               |

## Formulas

`P` amount, `n` months, `i = rate / 1200`.

- Equal payments: `A = P·i / (1 − (1 + i)^−n)`; for `i = 0`: `P / n`. This is the present value
  formula of a series of payments, solved for the payment.
- Equal principal: principal `P / n` each month, interest on the rest. Total interest
  `P·i·(n + 1) / 2`.
- Each month: interest = balance × `i`, principal = payment − interest.

Use `-Math.expm1(-n * Math.log1p(i))` for the denominator, which stays exact for small rates.

`calculateLoan` returns `payment` (first month), `lastPayment`, `totalInterest`, `totalFees`,
`totalPaid`, and `schedule` (`month`, `payment`, `interest`, `principal`, `balance`). At most 600
rows.

## UI

- Report rows: inputs; monthly payment (equal principal: "First payment" and "Last payment"), fee,
  total interest, total cost.
- Schedule with tabs "Yearly" and "Monthly" and chart or table, as in compound interest. Chart:
  interest and principal per year as stacked bars, balance as a line.
- The yearly table adds up the months.

## Texts

- `calculators.loan`: "Loan Calculator" · "Calculate the monthly payment, the total interest and the
  repayment schedule of a loan. Additionally, logged in users can save their calculations."
- "Loan amount", "Interest rate per year", "Loan term", "Repayment", "Equal payments", "Equal
  principal", "Monthly fee (optional)", "Monthly payment", "First payment", "Last payment", "Total
  interest", "Total fees", "Total cost", "Remaining debt".
- `infoFinance.loan`: both ways explained with the first test case, both formulas, "Your bank may
  count interest by days or round each payment, so its numbers can differ slightly."
- Terms: fi "annuiteetti" (equal payments), "tasalyhennys" (equal principal), "lyhennys" (principal
  part); sv "annuitet", "rak amortering", "amortering".

## Files to create or change

The list "A new calculator after platform/06" in the shared design, group "Saving and investing"
renamed to "Saving, investing and loans", `savesCurrency`, `README.md` and this epic.

## Test cases

Computed in Python with `decimal`, and the schedule run to the end leaves 0:

| Amount, rate, months, kind        | Payment                             | Total interest |
| --------------------------------- | ----------------------------------- | -------------- |
| 200,000, 4%, 300, equal payments  | 1,055.673681                        | 116,702.104179 |
| 10,000, 0%, 24, equal payments    | 416.666667                          | 0              |
| 15,000, 7.5%, 60, equal payments  | 300.569229                          | 3,034.153736   |
| 1,000, 12%, 1, equal payments     | 1,010                               | 10             |
| 200,000, 4%, 300, equal principal | first 1,333.333333, last 668.888889 | 100,333.333333 |

First month of the first case: interest 666.666667, principal 389.007014.

- **Independent check:** the present value of all payments at the loan's rate equals the amount.
- The principal parts add up to the amount; the last balance is exactly 0.
- Rate 0.0001%, 100%; 1 month and 600 months: no `NaN` or `Infinity`.
- With a fee of 5 over 24 months: total fees 120, total interest unchanged.

## Acceptance criteria

- The first case on the page, in the schedule and in the chart.
- 600 rows open without a noticeable delay (monthly table: 24 rows, then "Show more").
- Works at 320 px; the table scrolls sideways with the month fixed.

## Open questions

None.
