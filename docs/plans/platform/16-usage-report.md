# 16 Usage report

- Branch: `chore/usage-report` (from an up-to-date `epic/super-app`, PR into it) · Size: S
- Depends on: 05 · Can run alongside: everything
- Status: not started

Part of the [shared design](00-epic.md).

## Goal

With one command the owner sees what people save, so that the next step is chosen by use and not by
feeling.

## Decisions

- **Only counts from data that exists already.** No new tracking.
- **No personal data in the output:** no names, email addresses, ids or saved values.
- **It only reads.** The script contains no writing call, and a test checks that.
- **The owner runs it.** Agents never run it, because it reads the real database.

## Scope

One script and its pure counting functions.

## Out of scope

- A page in the app, page views (Vercel shows those), charts, a schedule.

## Design

`npm run usage-report` runs `scripts/usage-report.mjs` with Node and Prisma. It reads `DATABASE_URL`
the way Prisma does and never prints it. It first shows the host name and database name, without
user and password, and asks "Read from this database? (y/N)".

Per calculator collection, and per `calculator` in the shared one, it fetches only `userId` and
`createdAt`. `lib/usageReport.ts` turns them into:

1. Users, premium users, users with at least one save, new users can't be counted (no date is
   stored).
2. Per calculator: saves, users who save, saves in the last 30 and 90 days, free users at the limit.
   Sorted by users.
3. Per area: users who save; users who save in more than one area.
4. Users who saved in more than one month.
5. Later: aircraft, log entries, consents, one line each.

A number from fewer than 5 users is shown as "<5".

## Files to create or change

1. `lib/usageReport.ts` with tests.
2. `scripts/usage-report.mjs`, `package.json` (script).
3. `README.md`: one line under the commands. `AGENTS.md`: "Never run `npm run usage-report`".

## Test cases

- Two users with 3 saves each in crosswind and one with 1: 7 saves, 3 users, 2 at the limit (when
  both are free), all shown as "<5" where they are counts of users.
- A premium user with 3 saves isn't "at the limit".
- One user with saves in finance and aviation: counts in both areas, once in "more than one area".
- No data: every number is 0 and nothing fails.
- The script's text contains none of `create`, `update`, `delete`, `upsert`, `executeRaw`,
  `runCommandRaw` followed by `(`.

## Acceptance criteria

- The output fits on one screen in plain text.
- Answering anything but `y` ends the script without a query.
- The output contains no `@` and no 24-character id.

## Manual steps for the owner

Run it now and again after the epic is live, and note the date and the numbers. The roadmap says
which numbers matter.

## Open questions

None.
