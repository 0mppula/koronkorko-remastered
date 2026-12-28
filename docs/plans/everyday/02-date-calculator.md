# 02 Date Calculator

- Branch: `feature/date-calculator` (from an up-to-date `epic/super-app`, PR into it) · Size: M
- Depends on: 01, [i18n/16](../i18n/16-arabic.md) · Can run alongside: aviation, fitness
- Status: not started

Follow "A new calculator after platform/06" in the [shared design](../platform/00-epic.md) (points
10 and 25 for dates). Mirror [01](01-category-and-percentage-calculator.md). `<x>` is `date`, `<id>`
is `date`.

## Goal

How many days lie between two dates, and which date is a number of days before or after another.

## Decisions

- **Dates never meet a time zone.** They are `YYYY-MM-DD` strings. All maths uses whole days since a
  fixed day, so that a clock change can't remove a day.
- **The last day isn't counted** by default. A choice "Count the last day too" adds it, because both
  ways are common.
- **Weekdays means Monday to Friday.** Public holidays differ by country and change, so they are not
  subtracted. The result says so.
- **1900-01-01 to 2199-12-31.** Enough for births and long contracts.
- **`lib/dates.ts` is shared.** The training log uses it later.

## Scope

Two questions, saving and opening.

## Out of scope

- Public holidays, times of day, week numbers, other calendars (Arabic dates are Gregorian too),
  adding months or years.

## Inputs and results

| `kind`    | Fields                                               | Result                                                             |
| --------- | ---------------------------------------------------- | ------------------------------------------------------------------ |
| `between` | `startDate`, `endDate`, `countLastDay` (`no`, `yes`) | days; weeks and days; weekdays; weekend days; both weekdays' names |
| `add`     | `startDate`, `days` (−110,000 to 110,000, whole)     | the date and its weekday                                           |

- Start after end is fine: the result is the same number of days, and a line says "The end date is
  before the start date."
- `add`: a minus sign goes back. A result outside the range is an error on `days`: "The result must
  be between {min} and {max}."

## Formulas

`lib/dates.ts`, pure and without `date-fns`:

- `parseIsoDate(text)`: checks `/^\d{4}-\d{2}-\d{2}$/`, builds `Date.UTC(year, month − 1, day)`, and
  returns `null` unless the parts come back unchanged (2026-02-30 is rejected).
- `toDayNumber(text)`: the UTC time divided by 86,400,000. In UTC every day has the same length.
- `fromDayNumber(n)`, `addDays(text, n)`, `daysBetween(a, b)`, `countWeekdays(a, b)`.
- `countWeekdays` calculates full weeks × 5 plus a loop over at most 6 days. No loop over the whole
  range.
- `formatDate(text, locale)`: `Intl.DateTimeFormat(locale, { dateStyle: 'full', timeZone: 'UTC' })`;
  for `ar` with `-u-ca-gregory-nu-latn`, so that Arabic shows the Gregorian year and Western digits.

Unlike numbers, dates are written in the app's language, because they contain words.

## Zod schema rules

`createDateFormDataSchema(t)`: a missing date, "Enter a valid date.", "Enter a date between {min}
and {max}.", days whole. Hidden fields are stored as `null`.

## UI

- `<Input type="date" min max>`. The browser brings its own calendar and keyboard. Check that the
  field is readable in the dark theme (`color-scheme`).
- "Today" button next to each date. It uses the visitor's own calendar day (`getFullYear`,
  `getMonth`, `getDate`), not UTC.
- No date is filled in on the server: the server's day can differ from the visitor's. The fields are
  empty at first and the effect sets today after loading.
- The choice of the last day is a radio group with two sentences.

## Texts

- `calculators.date`: "Date Calculator" · "Calculate the days between two dates, or add days to a
  date. Additionally, logged in users can save their calculations."
- `everyday.date`: "Days between two dates", "Add or subtract days", "Start date", "End date",
  "Number of days", "Don't count the last day", "Count the last day too", "Today", "Days", "Weeks
  and days", "{weeks, plural, one {# week} other {# weeks}} and {days, plural, one {# day} other {#
  days}}", "Weekdays (Monday to Friday)", "Weekend days", "New date", `holidaysNote` "Public
  holidays are not taken into account."
- `infoEveryday.date`: how days are counted, with the first two test cases; weekdays; leap years.
- Terms: fi "arkipäivät (ma–pe)", never "työpäivät", which leaves out holidays; sv "vardagar
  (mån–fre)".

## Files to create or change

`lib/dates.ts` with its test first, then the list "A new calculator after platform/06". Page folder:
`app/[locale]/(calculators)/(everyday)/date-calculator/`.

## Test cases

Computed with Python's `datetime.date`; the weekdays were counted day by day:

| From       | To         | Days    | Weekdays | With the last day    |
| ---------- | ---------- | ------- | -------- | -------------------- |
| 2026-01-01 | 2026-12-31 | 364     | 260      | 365 days, 261        |
| 2024-02-28 | 2024-03-01 | 2       | 2        | 3 days, 3            |
| 2023-02-28 | 2023-03-01 | 1       | 1        | 2 days, 2            |
| 2026-03-28 | 2026-03-30 | 2       | 0        | 3 days, 1            |
| 1900-01-01 | 2199-12-31 | 109,572 | 78,266   | 109,573 days, 78,267 |

| Date       | Days | Result     |
| ---------- | ---- | ---------- |
| 2026-12-28 | 90   | 2027-03-28 |
| 2024-02-29 | 365  | 2025-02-28 |
| 2026-01-31 | −31  | 2025-12-31 |

- 2026-03-29 is the day of the European clock change. Run the tests of `lib/dates.ts` with
  `process.env.TZ` set to `Europe/Helsinki`, `America/New_York` and `Asia/Shanghai`: the same
  results.
- 2026-02-30, 2026-13-01, `28.12.2026` and 1899-12-31 are rejected.
- Swapped dates give the same count. Same date: 0 days, 1 with the last day.
- `addDays(a, daysBetween(a, b))` is `b` for every row above.

## Acceptance criteria

- With the computer's clock set to 00:30 in Helsinki, "Today" shows the new day.
- No hydration warning in the console.
- Works at 320 px, in Safari on an iPhone and with the keyboard.
- Arabic shows the year 2026, not a year of the Islamic calendar.

## Open questions

None.
