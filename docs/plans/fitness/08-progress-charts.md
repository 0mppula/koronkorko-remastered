# 08 Progress Charts

- Branch: `feature/progress-charts` (from an up-to-date `epic/super-app`, PR into it) · Size: M
- Depends on: 07 · Can run alongside: aviation, 09, 11
- Status: not started

A tab of the [training log](07-training-log.md), by the [shared design](../platform/00-epic.md).

## Goal

The user sees whether they get stronger or faster, and what their best results are.

## Decisions

- **Two charts:** the estimated one-rep max of an exercise, and the running pace for a range of
  distances.
- **Epley's formula, as in the calculator's main result**, for every set of up to 10 repetitions.
  Longer sets are left out of the chart, because the estimate gets rough; a line says how many.
- **The best entry of a day counts.** Several sets a day would make the line jump.
- **Records show all time, free for everybody.** The charts show 3 months free and everything with
  premium (`chartMonths`).
- **The entries stay visible to everybody.** Only the drawing is limited, and only in the browser.
- **No goals, no ratings, no comparison with others.**

## Scope

A "Progress" tab in `/training-log`.

## Out of scope

- Predictions, body weight over time, sharing pictures, volume per week.

## Design

- `GET /api/log-entries/series?type=lift&exercise=<key>` and `?type=run` return
  `{ date, weight, reps }` or `{ date, distance, time }` of all entries, newest 5,000, only these
  fields.
- `lib/progress.ts`, pure:
    - `getLiftSeries(entries)`: per day the highest estimate with its set.
    - `getRunSeries(entries, range)`: per day the fastest pace in the range.
    - `getLiftRecords(entries)`: the heaviest weight, and the highest estimate, each with date.
    - `getRunRecords(entries)`: the fastest run in each range.
    - `limitToMonths(series, months, today)`: calendar months; 3 months before 31 May is 28 or 29
      February.
- **Ranges of distance:** 4 to 6, 8 to 12, 18 to 24, and 40 to 45 km, called "About 5 km", "About 10
  km", "About a half marathon", "About a marathon"; and "All runs". Exact distances never repeat in
  training.
- **Chart:** Recharts line with points, time axis with true distances between the days, value axis
  not from 0 but with a margin of 5% around the values. **Faster is higher:** the pace axis is
  reversed, and says so.
- One entry: a point and the sentence that a line needs two. Colours and tooltip as in the compound
  interest chart. Loaded on demand. `aria-hidden`; the table under "Show as table" has the same
  numbers.
- Free: below the chart "You see the last 3 months." with a link that opens the limit window. If all
  entries are older, the chart isn't empty without a word: "Your last entry is older than 3 months."
  and the records remain.

## Texts

In `trainingLog`: "Progress", "Records", "Estimated one-rep max over time", "Pace over time",
"Heaviest weight", "Highest estimated one-rep max", "Fastest", the ranges, "Show as table",
`longSets` "{count, plural, one {# set} other {# sets}} with more than 10 repetitions are not in the
chart.", `fasterIsHigher` "Higher is faster.", `lastMonths`, `olderEntries`. In `premium`:
`limitCharts` "The free plan shows the last 3 months. Premium shows all of your training.",
`features.fullProgressHistory`.

## Files to create or change

`lib/progress.ts` with test; `app/api/log-entries/series/route.ts` with test;
`components/TrainingLog/Progress/`; `constants/data.ts` (`plans[].features`); messages; `AGENTS.md`;
the epic.

## Test cases

Estimates by hand, `weight × (1 + reps / 30)`:

| Day        | Sets             | Point                     |
| ---------- | ---------------- | ------------------------- |
| 2026-10-01 | 100 × 5          | 116.666667                |
| 2026-10-08 | 105 × 3, 90 × 10 | 120 (from 90 × 10)        |
| 2026-10-15 | 110 × 1          | 110                       |
| 2026-10-22 | 70 × 15          | none; counted as long set |

- Records: heaviest 110 kg on 2026-10-15; highest estimate 120 kg on 2026-10-08.
- Runs of 5 km in 25:00 and 5.2 km in 25:30 on one day: the point is 4.903846 min/km.
- `limitToMonths` with today 2026-05-31: from 2026-02-28 on, that day included.
- No entries, one entry, two on the same day: no `NaN` on the axes.

## Acceptance criteria

- The table above on the page, in kg and lb.
- Free and premium show the right span; after premium ends the records and the list are complete.
- 1,000 entries: the tab opens without a noticeable delay.
- Dark mode, 320 px, and in Arabic: time still runs from left to right.

## Open questions

None.
