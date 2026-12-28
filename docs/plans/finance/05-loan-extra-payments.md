# 05 Extra loan payments

- Branch: `feature/loan-extra-payments` (from an up-to-date `epic/super-app`, PR into it) · Size: M
- Depends on: 04 · Can run alongside: aviation, fitness
- Status: not started

Extends the [loan calculator](04-loan-calculator.md) by the rules of the
[shared design](../platform/00-epic.md).

## Goal

What paying more saves in interest, and how much earlier the loan is paid back.

## Decisions

- **Two kinds:** a fixed extra amount every month, and one single payment in a month the user
  chooses. Both can be used together.
- **The payment stays the same and the loan ends earlier.** That is the effect people ask for.
  Lowering the payment instead is out of scope.
- **Only the loan's own numbers.** The report doesn't say whether investing the money would be
  better.
- **Older saves open unchanged**: all new fields are optional.

## Scope

Three optional fields, a comparison with the same loan without them.

## Out of scope

- Fees for early repayment (the Info page mentions them), several single payments.

## Inputs

| Field            | Limits                                                      |
| ---------------- | ----------------------------------------------------------- |
| `extraMonthly`   | optional, above 0, up to 10¹²                               |
| `extraOnce`      | optional, above 0, up to the loan amount                    |
| `extraOnceMonth` | whole, 1 to the number of months; required with `extraOnce` |

They sit under "Extra payments (optional)", closed at first, open when a saved loan uses them.

## Calculation

Each month: `payment = min(balance + interest, regular + extraMonthly + (extraOnce in its month))`.
With equal principal, `regular` is `P / n` plus the interest of the smaller balance. The loan ends
when the balance is 0. A single payment planned after that has no effect, and the report says so.

`calculateLoan` also returns
`withExtra: { months, totalInterest, savedInterest, savedMonths, lastPayment } | null` and a second
schedule. Without extra payments the result is exactly as before.

## UI

Rows after a divider: "Paid back in", "Interest saved", "Time saved", "Last payment". The chart
shows both balances, the one without extra payments as a dashed line. The table shows the schedule
with extra payments.

## Texts

"Extra payments (optional)", "Extra every month", "Single extra payment", "In month", "Paid back
in", "Interest saved", "Time saved", "Balance without extra payments". `extraMonthRequired`: "Enter
the month of the single payment."; `extraAfterEnd`: "The loan is already paid back before month
{month}, so the single payment has no effect." Info: "Some banks charge a fee for paying back early.
Ask before you pay."

## Files to create or change

`schemas/finance.ts`, `types/calculations.ts`, `lib/calculatorFns/finance.ts`,
`lib/reportRows/finance.ts`, each with its test; the loan's `Calculator.tsx`, `Report.tsx`, chart,
`Info.tsx`; messages; this epic.

## Test cases

200,000 at 4% over 300 months, equal payments. Computed in Python with `decimal`, month by month:

| Extra              | Months | Interest saved | Last payment |
| ------------------ | ------ | -------------- | ------------ |
| 100 every month    | 259    | 18,019.660583  | 518.634002   |
| 10,000 in month 12 | 277    | 15,098.802820  | 237.365514   |
| both               | 240    | 30,051.540007  | 444.554510   |

- All payments together equal the amount plus the interest.
- 200,000 extra every month: paid back in month 1.
- A single payment in month 290 together with 100 every month: no effect, with the sentence.
- A loan saved by 04 opens and gives the same result as before.

## Acceptance criteria

- The three cases on the page. Emptying the fields gives the report of 04 again.
- `extraOnce` without a month shows the error on the month field, also when the section was closed
  (it opens).

## Open questions

None.
