# Roadmap: from calculators to one app

Plans for the second wave, made on 2026-12-28. The rules that all of them share are in the
[shared design](platform/00-epic.md). Whether a plan is done is written in its own Status line and
in the list of its epic, not here.

## Where this goes

KoronKorko has 28 calculators in three areas. It becomes one app that is

- **broader:** more calculators, a fourth area, six languages that search engines can find;
- **deeper:** money, flying and training each grow into a tool people come back to, with one account
  and one set of data.

What each area can do at the end:

| Area                            | A person can                                                                                 |
| ------------------------------- | -------------------------------------------------------------------------------------------- |
| [Finance](finance/00-epic.md)   | plan savings and withdrawals over a lifetime, work out a loan, compare variants              |
| [Aviation](aviation/00-epic.md) | work through a practice flight with one aircraft, a navigation log, balance and real weather |
| [Fitness](fitness/00-epic.md)   | keep a training log, see progress, and reuse their values in every calculator                |
| [Everyday](everyday/00-epic.md) | percentages, dates and VAT: a small test of a new area                                       |
| [Languages](i18n/00-epic.md)    | use all of it in English, Finnish, Swedish, Spanish, Chinese and Arabic                      |
| [Platform](platform/00-epic.md) | find, share, compare, print and export everything they saved, and delete it                  |

## The order

One stage after the other. Inside a stage from top to bottom, unless "Side by side" says otherwise.

### 1. Safe ground

| Plan                                                                         | Size | Why here                                                                |
| ---------------------------------------------------------------------------- | ---- | ----------------------------------------------------------------------- |
| [platform/01](platform/01-next-security-patch.md) Security patch             | S    | Done, live since 2026-12-28. It also closed two holes in the app itself |
| [platform/02](platform/02-next-16-upgrade.md) Next.js 16                     | L    | Done, live since 2026-12-28. Everything later is built on it            |
| [platform/03](platform/03-privacy-page.md) Privacy page                      | S    | Done. Every plan that stores something new updates the page             |
| [platform/04](platform/04-generic-save-api.md) One save API                  | L    | Done. Replaced 56 almost equal files                                    |
| [platform/05](platform/05-shared-calculations.md) Shared collection          | M    | Done. A new calculator needs no database model and no API route         |
| [platform/06](platform/06-split-by-area.md) One file per area                | M    | Done. Agents can work on two areas without conflicts                    |
| [everyday/01](everyday/01-category-and-percentage-calculator.md) Percentages | M    | Done. The first calculator built with the new recipe                    |
| [platform/07](platform/07-account-and-consent.md) Account and consent        | L    | Done. The app asks before it stores more about people                   |

### 2. Languages

| Plan                                                            | Size | Why here                                                    |
| --------------------------------------------------------------- | ---- | ----------------------------------------------------------- |
| [i18n/10](i18n/10-search-basics.md) Search basics               | M    | Done. Search engines find every page                        |
| [i18n/11](i18n/11-language-urls.md) Language in the address     | L    | Done. Every language has its own addresses                  |
| [i18n/12](i18n/12-translation-checks.md) Translation checks     | M    | Done. A second agent and tests check every translation      |
| [i18n/13](i18n/13-spanish.md) Spanish                           | L    | Done. The whole app is in Spanish at `/es`                  |
| [i18n/14](i18n/14-chinese.md) Chinese                           | L    | Done. The whole app is in Simplified Chinese at `/zh`       |
| [i18n/15](i18n/15-right-to-left-layout.md) Right-to-left layout | L    | Done. Every page can be mirrored; nothing changed for today |
| [i18n/16](i18n/16-arabic.md) Arabic                             | L    |                                                             |

This stage comes before the features on purpose: afterwards every feature is written in six
languages at once, and nothing has to be translated later.

### 3. The app around the calculators

| Plan                                                          | Size |
| ------------------------------------------------------------- | ---- |
| [platform/08](platform/08-my-calculations.md) My calculations | L    |
| [platform/09](platform/09-share-links.md) Share links         | M    |
| [platform/10](platform/10-area-pages.md) Area pages           | M    |
| [platform/11](platform/11-entitlements.md) Free and premium   | M    |

### 4. Finance

| Plan                                                                | Size |
| ------------------------------------------------------------------- | ---- |
| [finance/01](finance/01-saved-currency.md) Saved currency           | M    |
| [finance/02](finance/02-savings-goal-calculator.md) Savings goal    | M    |
| [finance/03](finance/03-financial-plan.md) Financial plan           | L    |
| [finance/04](finance/04-loan-calculator.md) Loan                    | L    |
| [finance/05](finance/05-loan-extra-payments.md) Extra loan payments | M    |

### 5. Aviation

| Plan                                                                             | Size |
| -------------------------------------------------------------------------------- | ---- |
| [platform/12](platform/12-profiles.md) Profiles, with aircraft                   | L    |
| [aviation/14](aviation/14-practice-navigation-log.md) Practice navigation log    | L    |
| [aviation/15](aviation/15-aircraft-stations.md) Aircraft stations                | M    |
| [aviation/16](aviation/16-cg-envelope.md) Balance envelope                       | M    |
| [aviation/17](aviation/17-takeoff-and-landing-cg.md) Takeoff and landing balance | M    |
| [aviation/18](aviation/18-practice-problems.md) Practice problems                | L    |
| [aviation/19](aviation/19-runway-distance-calculator.md) Runway distance         | M    |
| [aviation/20](aviation/20-metar-fill.md) Fill from METAR                         | L    |
| [aviation/21](aviation/21-climb-gradient-calculator.md) Climb gradient           | M    |
| [aviation/22](aviation/22-climb-and-descent-legs.md) Climb and descent           | M    |

### 6. Fitness

| Plan                                                               | Size |
| ------------------------------------------------------------------ | ---- |
| [fitness/06](fitness/06-race-predictor.md) Race predictor          | M    |
| [fitness/07](fitness/07-training-log.md) Training log              | L    |
| [fitness/08](fitness/08-progress-charts.md) Progress charts        | M    |
| [fitness/09](fitness/09-energy-needs-calculator.md) Energy needs   | M    |
| [fitness/10](fitness/10-body-profile.md) Body profile              | M    |
| [fitness/11](fitness/11-plate-loading-calculator.md) Plate loading | M    |

### 7. Across all areas

| Plan                                                                 | Size               |
| -------------------------------------------------------------------- | ------------------ |
| [platform/13](platform/13-report-rows.md) Reports as rows            | L, 3 pull requests |
| [platform/14](platform/14-compare.md) Compare results                | L                  |
| [platform/15](platform/15-print-and-export.md) Print and spreadsheet | M                  |

### Any time

- After stage 2: [everyday/02](everyday/02-date-calculator.md) dates (M) and
  [everyday/03](everyday/03-vat-calculator.md) VAT (S).
- After platform/05: [platform/16](platform/16-usage-report.md) usage report (S). Early is better,
  because it shows what people use.
- Six older problems, found while checking platform/01 and 02. The live version has them too, so each
  is one small `fix/` branch from `master` with a pull request into `master` (D5 in the
  [shared design](platform/00-epic.md)):
    - **Paying with another email.** Someone who pays with a different email than the one of their
      account is charged and stays on the free plan, because the webhook finds people only by email.
      Proposal: send the user id along as `client_reference_id`, look for it first in the webhook,
      and keep the email as the second way. It changes Stripe code, so it needs your decision (D2).
      Do this one first.
    - **An old choice comes back.** Choose a plan, close the login window or cancel at GitHub, and
      sign in later: the payment page opens. In `components/Nav/LoginModal.tsx`, pass `'/'` instead of
      `''`, and forget the chosen link when the window closes. (The epic passes the current address
      since i18n/11, so there only the second half is missing.)
    - **Error on the front page** when a search parameter appears twice (`/?q=a&q=b`).
    - **Two Node versions.** CI uses 24, the owner's computer 22. An `.nvmrc` that CI reads too keeps
      the lockfile stable.
    - **A changed calculation, opened again.** Change a saved calculation, save it, and open it again
      from the list without reloading: the page gets the typed text instead of numbers. Heart rate
      zones crashes, and wind triangle shows a true heading of 350° instead of 359°. In
      `hooks/useCalculationMutations.ts`, put the server's answer into the list after an update
      and after a rename.
    - **Monthly deposits, opened again.** The database returns the number for "monthly" slightly
      rounded. A reopened dollar cost average calculation then shows no frequency, says "/y" and
      counts one deposit too few. Two `BUG:` tests describe it (`lib/utils.test.ts`,
      `lib/calculatorFns/finance.test.ts`).

After each of the stages 4 to 6: one round of fixes only.

## How to run a plan

1. Merge the plans it depends on. Start a **new** session for each plan, so that old context doesn't
   get in the way.
2. Give the agent this:

    > Implement `docs/plans/<area>/<file>.md`. Read it, `docs/plans/platform/00-epic.md` and
    > `AGENTS.md` completely before you start. Where the merged code differs from the plan, follow
    > the code and tell me. Update `epic/super-app`, then create the branch named in the plan from
    > it. First show me your implementation plan and anything in the plan that is unclear or wrong,
    > and wait for my answer.

3. Read its implementation plan. This is the cheapest moment to change something.
4. When it is done, it pushes the branch and opens the pull request into `epic/super-app` by itself
   ("Git" in `AGENTS.md`). Let a new session look at it with `/code-review`. Then test the
   acceptance criteria by hand and do the "Manual steps for the owner".
5. Look at the Vercel preview, merge.
6. The pull request also sets the plan's Status line to `done`, ticks the list in its epic, and
   corrects the plan and the shared design where the code became different.

Nothing is live before the epic itself is merged into `master`. That happens once, when every plan is
done. Only platform/02 and fixes for the live version go into `master` on their own.

An L plan has an order of commits or parts. If a session gets long, finish a part, commit, and go on
in a new session with "Parts 1 to 3 are committed; continue with part 4".

## Side by side

Two agents at once need two folders. A git worktree is a second folder of the same repository:

1. Once: add `.claude/worktrees/` to `.gitignore`. If agents in worktrees shall start the app, a
   file `.worktreeinclude` with the line `.env.local` copies your local settings there. That gives
   them your secrets, so it is your decision.
2. Start each agent with `claude --worktree <name>`. It works in `.claude/worktrees/<name>/`.
3. A worktree can't check out a branch that your main folder has open. So push the epic and add to
   the prompt: "You are in a git worktree. Run `npm install`, then `git fetch origin` and
   `git switch -c <branch> --no-track origin/epic/super-app`."
4. Use another port for each dev server: `npm run dev -- -p 3001`. Signing in works only on the
   address in `NEXTAUTH_URL`.

Good pairs:

| Stage | Can run at the same time                                                                                                     |
| ----- | ---------------------------------------------------------------------------------------------------------------------------- |
| 1     | platform/03 with anything                                                                                                    |
| 2     | i18n/12 with 10 or 11; then 13 with 14                                                                                       |
| 3     | platform/09 with 10                                                                                                          |
| 4–6   | one plan per area. Before platform/12: finance with aviation/21, fitness/06 or fitness/11. After it: all areas               |
| never | two plans that add a unit (aviation/19, fitness/09); any plan with texts while 13, 14 or 16 is open; anything beside i18n/11 |

Message files and `prisma/schema.prisma` often conflict in small ways. Merge one pull request, let
the other agent bring its branch up to date, then merge the second.

You check every pull request by hand, so two or three at once is a sensible limit.

## What only you can do

- [x] Check and merge pull request #59 (platform/01). It is live, so these plans can be pushed.
- [x] Merge both pull requests of platform/02 (#60 and #61). The upgrade is live.
- [x] Delete `NEXTAUTH_URL` in the Vercel project and redeploy
      ([platform/02](platform/02-next-16-upgrade.md), manual steps). Signing in depends on it.
- [x] Merge both pull requests of `fix/next-16-follow-up`: into `master` and into `epic/super-app`.
- [ ] Merge `epic/super-app` into `master` once, when every plan is done.
- [ ] Find out which database the Vercel previews use. If it is the real one, don't test saving
      there, and give the previews their own.
- [x] Fill in the facts for the privacy page: who is responsible, a contact address, where the
      database is (platform/03).
- [x] Approve the English privacy text and the consent texts of platform/03 and 07.
- [ ] Approve the English consent texts of fitness/07 and 10.
- [x] Approve the change of the `jwt` callback in platform/07. It also ends the possibility that two
      accounts without an email address are mixed up.
- [x] Approve `@radix-ui/react-direction` as a direct dependency (i18n/15). It was already installed
      as a part of other packages.
- [ ] Run `npx prisma db push` when the epic goes live, for the new indexes of platform/05, 07, 12
      and fitness/07. Everything works without it, only slower with much data.
- [ ] Test paying and cancelling after platform/02. Agents can't. (Signing in works, checked on
      2026-12-29.)
- [ ] Submit the sitemap in Google Search Console when the epic is live (i18n/10 and 11).

## Decisions made for you

They are the points D1 to D9 in the [shared design](platform/00-epic.md). Change them there before
the plans that use them start. The ones with the largest effect:

- Aviation stays a training tool and never says "go".
- Nothing that is free today becomes paid. New premium features: more than one aircraft, four
  results side by side, charts for all time, every spreadsheet.
- Chinese is Simplified Chinese; Spanish is neutral with "tú"; Arabic uses the digits 0–9.
- The training log is free without a limit.
- Health-related values are saved only with consent.

## Check the direction

New features can only be measured once the epic is live. Until then the numbers show how people use
the current version.

| When                            | Look at                                                                     | What it can change                                             |
| ------------------------------- | --------------------------------------------------------------------------- | -------------------------------------------------------------- |
| now, and after the release      | the usage report (platform/16) and Vercel Analytics; write down the numbers | the order of finance, aviation and fitness                     |
| 2 to 3 months after the release | Search Console: Finnish and Swedish pages and searches                      | how much more to invest in new languages and small calculators |
| 6 months after the release      | visits of the everyday area                                                 | no noticeable visits: add nothing more to it                   |
| after the release               | how many people save a financial plan and open it again                     | whether deeper tools or more calculators bring people back     |
| after the release               | the same for aircraft and log entries                                       | stop or go on with the rest of that area                       |

What we know today: large calculator sites get about three quarters of their visits from search,
while planning tools live from people who come back. Google can build simple calculators inside its
own results now. So the languages bring people in, and the deeper tools give them a reason to
return. Both are expectations, not facts, and the table above is there to test them.

## Not planned, and why

| Idea                                                               | Reason                                                                         |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| Live share prices                                                  | A licence to show them costs from about $149 a month                           |
| Bank connections                                                   | Need a registration with the financial regulator                               |
| Recommending funds, shares or loans                                | Investment advice needs a licence                                              |
| Tax, salary and national loan rules                                | Change every year in every country                                             |
| Body mass index, weight goals                                      | Little use, and easy to do harm                                                |
| Apple Health, Garmin and other devices                             | Need native apps or contracts; a lot of upkeep                                 |
| Social feed, ranking                                               | Another kind of product                                                        |
| Real flight planning, maps, NOTAMs                                 | Free and paid tools are far ahead, and mistakes are dangerous                  |
| Offline use, native apps, widgets for other sites, an AI assistant | Not before people come back regularly                                          |
| Merging your other apps                                            | You didn't choose it                                                           |
| Marine navigation                                                  | The cheapest new group of users to test later: the wind and speed maths exists |
