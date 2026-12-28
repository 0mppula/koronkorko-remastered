# 07 Training Log

- Branch: `feature/training-log` (from an up-to-date `epic/super-app`, PR into it) · Size: L
- Depends on: 06, [platform/12](../platform/12-profiles.md) · Can run alongside: aviation, 09, 11
- Status: not started

Points 17, 18 and 25 of the [shared design](../platform/00-epic.md). Model, store and API mirror
[profiles](../platform/12-profiles.md).

## Goal

A signed-in user writes down lifts and runs in a few seconds and uses them in the calculators.

## Decisions

- **Two kinds of entry: a lift and a run.** The two that the app can calculate with.
- **One entry is one best set**, not a whole workout: exercise, weight, repetitions. Apps for
  complete workouts exist and are good; this log feeds the one-rep max.
- **The user names the exercise.** The app offers names already used, and five to start with. No
  library.
- **No notes field.** People would write about pain and illness, which is more sensitive than the
  app needs.
- **Saving needs consent of the kind `training`** (default D9), because a series over time says
  something about a person's health.
- **Free and without a limit.** The log is the reason to come back.
- **The date is a calendar day**, today by default, never in the future, and never through a time
  zone.

## Scope

Model, API, `/training-log`, "Add to training log" and "Fill from training log" in two calculators.

## Out of scope

- Charts and records ([08](08-progress-charts.md)), workouts, plans, timers, reminders, devices,
  imports, sharing.

## Data

```prisma
model LogEntry {
  id        String   @id @default(auto()) @map("_id") @db.ObjectId
  userId    String   @db.ObjectId
  type      String
  date      String
  data      Json
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, type, date])
}
```

| Type   | `data`                                                                           |
| ------ | -------------------------------------------------------------------------------- |
| `lift` | `exercise` (1 to 30 characters), `weight` kg and `reps` as in one-rep max        |
| `run`  | `distance` km and `time` min as in running pace (their pace must fit its limits) |

- `date`: `YYYY-MM-DD`, from 1970-01-01 to tomorrow on the server's clock. Tomorrow, because a user
  east of the server may already have the next day.
- Exercise names: trimmed, several spaces become one. "Squat" and "squat" are the same exercise:
  `exerciseKey` (lower case, without accents) is stored in `data` by the server; the name is shown
  as typed last.

## API

Through `handleRequest`; every query has `userId`.

| Route                            | What it does                                                                        |
| -------------------------------- | ----------------------------------------------------------------------------------- |
| `GET /api/log-entries`           | `?type=`, `?exercise=`, `?before=<date>_<id>`; 50 entries, newest first, and `next` |
| `GET /api/log-entries/exercises` | the user's exercise names with the number of entries                                |
| `POST /api/log-entries`          | `{ type, date, data }`; 403 `consentRequired` without consent                       |
| `PUT /api/log-entries/[id]`      | the same body; the type can't change; needs consent                                 |
| `DELETE /api/log-entries/[id]`   | never needs consent                                                                 |

- Order: `date` down, then `id` down. The next page: `date < d` or (`date = d` and `id < i`). So new
  entries never shift a page.
- The filter by exercise reads `data.exerciseKey`. Prisma can't filter inside `Json` on MongoDB.
  Read the user's lifts with only the needed fields and filter in the code; a user has thousands at
  most.
- "Download my data" contains all entries; withdrawing the consent deletes them (07).

## UI: `/training-log`

- At the top the form, always open: tabs "Lift" and "Run", the fields in one row on a wide screen,
  "Add". After adding, date and exercise stay and the focus goes to the weight, so that the next set
  is quick.
- `<datalist>` for the exercise names. Starting names, translated: Squat, Bench press, Deadlift,
  Overhead press, Row.
- Below it the list by date: lifts with weight × repetitions and the estimated one-rep max, runs
  with distance, time and pace. "Edit", "Delete" (with "Undo" in the toast for 5 seconds: delete
  only when it has passed or the page is left). "Show more".
- Filter by kind and exercise in the address.
- Signed out: what the log does and a sign-in button. No local copy.

**In the calculators** (actions menu):

- One-rep max and running pace (only when it has distance and time): "Add to training log" asks for
  the exercise and the date.
- "Fill from training log": the last 10 fitting entries.

## Texts

New namespace `trainingLog`: "Training log", "Lift", "Run", "Exercise", "Weight", "Repetitions",
"Distance", "Time", "Date", "Add", "Estimated one-rep max", "Show more", "Undo", "Add to training
log", "Fill from training log", `empty` "Nothing here yet. Add your first lift or run above.", the
starting names. In `account`: `consent.training.title` "Save your training?",
`consent.training.text` "Your training log shows over time how you train. We store it only so that
you can see and use it, and nobody else sees it. You can withdraw this at any time under Account;
the log is then deleted." Validation: "Choose a date that isn't in the future."

The owner approves the English consent text (default D8). Terms: fi "harjoituspäiväkirja",
"toistot"; sv "träningsdagbok", "repetitioner".

## Files to create or change

The checks of dates come from `lib/dates.ts` of the
[date calculator](../everyday/02-date-calculator.md). If that plan isn't merged yet, create the file
here as it is described there, with its tests.

1. `prisma/schema.prisma`, `npx prisma generate`; `schemas/fitness.ts`, `types/logEntries.ts`,
   tests.
2. `lib/logEntries/` (store, paging, `exerciseKey`), routes, tests.
3. `lib/queryFns/logEntries.ts` (`useInfiniteQuery`), query key.
4. `app/[locale]/training-log/`, `components/Form/actions/`.
5. `constants/navigation.ts`, `constants/consent.ts`, `lib/account.ts`, `infoPrivacy`, messages,
   `AGENTS.md`, the epic.

## Test cases

- Without consent: 403 and nothing stored. After withdrawing: the log is empty, the download too.
- 120 entries on the same day: three pages (50, 50, 20) without gaps or doubles, also when one is
  added between two pages.
- `Squat`, `squat`, `SQUAT`: one exercise. `Maastaveto` and `maastaveto`: one.
- Another user's entry: 404 for `PUT` and `DELETE`.
- `date`: `2026-02-30`, `2026-1-5`, two days ahead: 400. Tomorrow: allowed.
- 100 kg × 5 shows 116.67 kg, as in the calculator.
- `data` with extra fields: they aren't stored.

## Acceptance criteria

- Add three sets with the keyboard only, without touching the mouse.
- At 23:30 in Helsinki an entry gets today's date, and still has it when the computer's time zone
  changes to New York.
- lb and miles: values keep their meaning after switching units.
- 320 px: the form is one column, the list readable.

## Manual steps for the owner

- Approve the consent text.
- `npx prisma db push` for the index, when it suits you.

## Open questions

None.
