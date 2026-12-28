# 18 Practice Problems

- Branch: `feature/practice-problems` (from an up-to-date `epic/super-app`, PR into it) · Size: L
- Depends on: 14, [platform/10](../platform/10-area-pages.md) · Can run alongside: 19, 21, fitness
- Status: not started

A page of its own, not a calculator. Rules in the [shared design](../platform/00-epic.md).

## Goal

A student pilot gets a new problem with every click, solves it by hand or with a flight computer,
types the answer and sees whether it is right and how it is done.

## Decisions

- **Problems are generated**, so they never run out and no exam question is copied.
- **The same functions as the calculators check them.** The working is the one of 14.
- **Answers count with a tolerance**, because a flight computer is read by eye. The tolerance is
  shown before the answer.
- **Free for everybody, without an account.** Nothing is stored; the score lives as long as the
  page.
- **No exam promise.** The page says that it follows no authority's exam.

## Scope

`/practice-problems` with four kinds of problems.

## Out of scope

- Progress over time, ranking, timed exams, multiple choice, texts of real exam questions.

## Kinds

| Kind               | Given                                     | Asked                              | Tolerance (own choice)  |
| ------------------ | ----------------------------------------- | ---------------------------------- | ----------------------- |
| Wind triangle      | true course, TAS, wind                    | true heading, groundspeed          | ±2°, ±3 kt              |
| Heading            | true heading, variation, deviation        | magnetic and compass heading       | exact (whole degrees)   |
| Time and fuel      | distance, groundspeed, burn rate, reserve | time in minutes, fuel with reserve | ±1 min, ±2% of the fuel |
| Weight and balance | four stations with weight and arm         | total weight, center of gravity    | ±1 of the unit, ±0.5%   |

Fuel problems are in L or US gal and speeds in kt, as in training. Weight and balance uses the
user's units.

## Generator

`lib/practice/generateProblem.ts`, pure: `generateProblem(kind, seed)` returns
`{ kind, given, seed }`; `solveProblem(problem)`; `checkAnswer(problem, answer)` returns per field
`correct`, `expected`, `difference`.

- A small seeded generator (mulberry32, a few lines) instead of `Math.random`, so that a test can
  repeat a problem.
- Round values: courses and headings whole degrees, winds in steps of 10° and 5 kt from 5 to 40 kt,
  TAS 80 to 160 kt in steps of 5, distances 10 to 120 NM, variation 0 to 15° whole.
- Reject and draw again (at most 50 times) if: the wind correction is below 2° (too easy to guess)
  or above 25°, the groundspeed is below 40 kt, or the time is below 5 or above 120 minutes. After
  50 tries use a fixed problem of that kind.
- **Angles** are compared around the circle: 359° and 1° differ by 2°.
- **Avoid unfair rounding:** heading problems use whole numbers only, so the answer is a whole
  number.

## UI

- `app/[locale]/practice-problems/page.tsx`: heading, notice, tabs with the four kinds, the problem
  as a small table, the answer fields, "Check".
- After checking: per field a word ("Right" or "Not quite"), the correct value and the difference;
  then the working; "Next problem" gets the focus.
- An empty field counts as not answered, not as wrong.
- "Show the solution" without an answer doesn't count in the score.
- The score "4 of 6 right" is per kind. The result is announced to screen readers
  (`aria-live="polite"`).
- A link on `/aviation`, on the wind triangle, heading, time-speed-distance and weight and balance
  pages, and in the navigation log.
- The first problem is drawn in the browser after loading, so that server and browser can't differ.

## Texts

Namespace `practice`: "Practice problems", `intro` "Solve them by hand or with a flight computer,
then check your answer.", the names of the kinds, the questions as whole sentences, "Your answer",
"Check", "Right", "Not quite", "Correct answer", "Difference", "Show the solution", "Next problem",
"{right} of {total} right", `toleranceNote` "Answers within {tolerance} count as right.", `notExam`
"These problems follow no authority's exam." Metadata: title and description; the page is in the
sitemap.

## Files to create or change

1. `lib/practice/` with tests.
2. `app/[locale]/practice-problems/`, `components/Practice/`.
3. `messages/<locale>/practice.json`, `loadMessages`, `lib/pageMetadata.ts`.
4. Links; `README.md`; `AGENTS.md` (a new kind: generator, solver, test); the epic.

## Test cases

- 5,000 seeds per kind: every problem is within the rules above, solvable, and `checkAnswer` accepts
  the exact solution and the solution rounded to whole numbers.
- The same seed gives the same problem.
- Wind triangle: for 200 seeds the solution, checked by adding vectors in the test, gives the
  course.
- Answer 1° for 359°: right with ±2°. 003° for 359°: not.
- Course 125°, wind 010°/25, TAS 95: true heading 111.20°, groundspeed 102.82 kt; answers 111 and
  103 are right, 115 is not.
- `''`, `abc`, `1e9`: no crash, not right.

## Acceptance criteria

- Ten problems of each kind solved in the browser by typing the shown solution: all right.
- Works with the keyboard alone, at 320 px, and in Arabic with numbers from left to right.
- Leaving the page forgets the score. Nothing is sent to the server (network panel).

## Open questions

None.
