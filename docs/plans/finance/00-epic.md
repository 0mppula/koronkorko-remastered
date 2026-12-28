# Epic: Finance, from calculators to a money tool

Plans: `docs/plans/finance/` · [Roadmap](../00-roadmap.md) · [Shared design](../platform/00-epic.md)

## Goal

A person can work on their own money questions in one place: how much to save for a goal, how a
long-term plan develops, and what a loan costs. Amounts keep the currency they were saved in, and
every tool uses the same maths as the compound interest calculator.

## Why these five

- Long-term plans are what people pay small finance tools for: ProjectionLab sells saved and
  compared plans for $129 a year and started as a one-person project
  ([pricing](https://projectionlab.com/pricing),
  [its story](https://projectionlab.com/blog/we-reached-1m-arr-with-zero-funding), read on
  2026-12-27).
- Loan and mortgage calculators are the most searched finance calculators, and the app has none. The
  competition for those searches is hard, so the loan calculator has to be useful as part of a plan,
  not only as a page to be found.
- The Swedish krona is missing although the app speaks Swedish, and old saves change their currency
  sign when the setting changes. 01 fixes both before more money is saved.

## Rules for this area

- **The user types every assumption.** The app never suggests a return, a fund, a share or a loan,
  and never says that a plan is good. The notice "Not financial advice" stays under every report.
- **Amounts are never converted** between currencies.
- **One set of maths.** A result fed into the compound interest calculator gives the same balance.
- **National rules stay out:** lending limits, interest deductions, tax and pensions change every
  year.
- Exact values are calculated and stored; only shown values are rounded.

## Plans and status

Update this list in the pull request of each plan. The order is the order of work.

- [ ] **[01 Saved currency](01-saved-currency.md)** (M)
- [ ] **[02 Savings goal calculator](02-savings-goal-calculator.md)** (M)
- [ ] **[03 Financial plan](03-financial-plan.md)** (L)
- [ ] **[04 Loan calculator](04-loan-calculator.md)** (L)
- [ ] **[05 Extra loan payments](05-loan-extra-payments.md)** (M)

After 05: one round of fixes only, then the next area.

## Not planned

Live share prices (a licence to show them costs from about $149 a month), bank connections, tax and
salary, budgeting and net worth, comparing real loan offers.
