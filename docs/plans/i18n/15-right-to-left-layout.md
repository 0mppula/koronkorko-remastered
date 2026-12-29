# 15 Right-to-left layout

- Branch: `chore/right-to-left-layout` (from an up-to-date `epic/super-app`, PR into it) · Size: L
- Depends on: 11 · Can run alongside: 13, 14
- Status: done

Prepares [Arabic](16-arabic.md). Part of the second wave of the [language epic](00-epic.md) and the
[shared design](../platform/00-epic.md).

## Goal

The layout can be mirrored for a language written from right to left. For today's languages nothing
changes.

## Decisions

- **Classes that follow the text direction** (`ms-`, `pe-`, `start-`, `text-start`) replace left and
  right ones. Tailwind 3.4 and tailwind-merge 2.2 know them. No second set of styles for Arabic.
- **Number fields, formulas and charts stay left to right.** Numbers are written that way in Arabic
  too. A field with its unit or currency is one block that isn't mirrored.
- **Numbers inside sentences are isolated.** Without that, `−5.00 °C` shows its minus sign on the
  wrong side.
- **Things with a direction in the real world are not mirrored:** the crosswind side, runway
  drawings, the balance envelope. Arrows that mean "back" or "next" are.
- **A check stops new left and right classes.**

## Scope

About 110 classes in 44 files, arrows, Radix components, number fields, reports, charts, a hidden
way to look at it.

## Out of scope

- Arabic texts, fonts and the language itself. A new look.

## Design

**Direction.** `localeDirections: Record<Locale, 'ltr' | 'rtl'>` in `constants/data.ts` (all `ltr`
for now). The layout sets `<html lang dir>`.

**To look at it:** in development only, `?dir=rtl` sets `document.documentElement.dir` and the
provider's direction. It must not exist in the production build.

**Radix** (Select, DropdownMenu, Tabs, RadioGroup, ScrollArea) reads the direction from its own
provider, not from `<html>`: arrow keys and the side of submenus depend on it. Add
`DirectionProvider` to `components/providers/`.

**Classes:**

| Today                                                             | New                                      |
| ----------------------------------------------------------------- | ---------------------------------------- |
| `ml-`, `mr-`, `pl-`, `pr-`                                        | `ms-`, `me-`, `ps-`, `pe-`               |
| `left-`, `right-`                                                 | `start-`, `end-`                         |
| `text-left`, `text-right`                                         | `text-start`, `text-end`                 |
| `border-l`, `rounded-l`                                           | `border-s`, `rounded-s`                  |
| `space-x-2`                                                       | `gap-2` with `flex`                      |
| `ArrowLeft` (BackButton), `ChevronRight` (dropdown menu)          | the same icon with `rtl:-scale-x-100`    |
| `left-[50%] translate-x-[-50%]` and its slide animations (dialog) | unchanged: it centres in both directions |
| `data-[side=left]:…`, `data-[side=right]:…` (Radix)               | unchanged: the sides are real sides      |

`tailwindcss-animate` has no direction-neutral slides; none is needed.

**Number fields.** The wrapper in `NumberInputWithIcon`, `HoursMinutesInput` and
`ContributionToggleInput` gets `dir="ltr"`. Labels, hints and errors stay outside it. Inside the
wrapper the classes follow the direction too, which there is always `ltr`, so the check needs no
exceptions for these files. A plain `Input` with `type="number"` sets `dir="ltr"` by itself.

**Values in reports.** `getTextDirection(text)` in `lib/utils.ts` returns `rtl` if the text has a
right-to-left letter (`/\p{Script=Arabic}|\p{Script=Hebrew}/u`), else `ltr`. `ReportGroup` wraps the
value in `<bdi dir={…}>`. Tables do the same per cell. So `+10.00 °C`, `270° / 15 kt` and `1:23:45`
always read as in English.

**Formulas** in Info pages: the elements that show a formula get `dir="ltr"` and `text-start` from
the page's direction. Look for them in all `Info.tsx` files; if they are plain paragraphs, add a
small `Formula` component. They are, so there is one (`components/Report/Formula.tsx`).

**Charts** stay left to right: their container gets `dir="ltr"`, the tooltip's text uses `<bdi>`.

**Toasts:** `sonner` reads `dir` from `<html>`, but not for its place: `components/ui/sonner.tsx`
moves it to the other corner. There is no close button.

**The check:** a test (`lib/directionClasses.test.ts`) reads `app/` and `components/` and fails for
left or right classes, with a list of allowed files and classes. It names the replacement in its
message.

## Also in this pull request: no empty required fields

Asked for by the owner on 2026-12-29. It has nothing to do with the direction, so it comes **first and
in a commit of its own**. Take the "before" screenshots after it.

Four calculators show an empty required field after switching the question. They get a default value
that fits the other ones, so that every question shows the same example from another side:

| Calculator          | Field      | Default (base unit) | Fits                              |
| ------------------- | ---------- | ------------------- | --------------------------------- |
| `percentage`        | `part`     | 12                  | 15% of 80                         |
| `percentage`        | `from`     | 80                  | 80 + 15% = 92                     |
| `percentage`        | `to`       | 92                  | 92 is 15% more than 80            |
| `timeSpeedDistance` | `time`     | 90 min              | 210 NM at 140 kt                  |
| `descentPlanning`   | `distance` | 20 NM               | 6,000 ft at 600 ft/min and 120 kt |
| `runningPace`       | `pace`     | 5 min/km            | 10 km in 50 min                   |

- **Optional fields stay empty** (gust, stall speed, resting heart rate, taxi fuel): empty means "not
  used", and a value would change the result. Fields that start at 0 stay as they are.
- **A saved calculation** stores only the fields of its own question. After opening it, the others
  are empty (`withMissingInputs`). Switching the question should fill an empty required field with
  its default there too. Never fill a field that is shown when the calculation opens.
- `AGENTS.md`: a required field always has a default value, also when it is hidden at first. Say
  the same in `docs/adding-a-calculator.md` and in `docs/plans/_template.md` if they mention defaults.

## Needs the owner's approval

`@radix-ui/react-direction` as a direct dependency. It was already installed as a part of the Radix
packages. Approved on 2026-12-29.

## Files to create or change

1. `constants/data.ts`, `app/[locale]/layout.tsx`, `components/providers/`.
2. `components/ui/*`, then `components/*`, then `app/*`, one commit each.
3. `lib/utils.ts` (`getTextDirection`), `components/Report/*`.
4. The check, `AGENTS.md` (Code style: direction-neutral classes; values in `<bdi>`).

## Test cases

- `getTextDirection`: `−5.00 °C`, `1:23:45`, `Boeing 737` → `ltr`; `15 kt من اليمين` → `rtl`; empty
  → `ltr`.
- Every question of the four calculators gives a result with the default values, and all questions of
  one calculator agree with each other.
- The check finds `ml-6`, `md:right-6`, `-right-2`, `!pr-10`, and not `left-[50%]` in the dialog,
  `text-lg` or `mr` in a word.

## Acceptance criteria

- No required field is empty in any calculator, whatever is selected.
- **Before and after in English, light and dark:** screenshots of the landing page, one calculator
  per area with a report, the Preferences window, the menus and the login window at 320, 768 and
  1280 px are the same pixel for pixel. Take the first set before the first change.
- With `?dir=rtl`: labels on the right, number fields unchanged inside, the menu opens to the
  correct side, "Back" points to the right, no sideways scrolling at 320 px.
- With `?dir=rtl` the arrow keys in tabs and radio groups move the way they look.
- `−5.00 °C` in a report has its minus sign on the left.

## Built differently

- **A fifth calculator had an empty required field:** weight and balance, where a station can change
  between a weight and an amount of fuel. The new default is 0, and 450 lb for the fuel station (its
  75 gal of AVGAS).
- **The descent angle question gives 18.84 NM, not 20.** Its default stays the usual 3°, and 20 NM
  is a little flatter. The test names this one difference.
- **One request more is possible.** After a new calculation is saved, the form still has the hidden
  defaults and the saved data doesn't. The next "Calculate" then sends the same values once more,
  which changes nothing.
- **Also mirrored:** the icons for logging in and out and for opening another page, and the corner
  of the toasts. `iconPosition` of `ButtonWithIcon` is `start` or `end` now.
- **Names and emails** that are too long are cut at their own end, also on a mirrored page.
- **Formulas inside a sentence** have no `Formula`: the text around them comes from the messages. In
  Arabic they get the invisible characters of [16](16-arabic.md), like the numbers in sentences.
- **Compared with 964 pictures** of the old and the new version instead of a few pages: every page in
  all five languages at 320, 768 and 1280 px, six of the pages also in dark, and the windows and
  menus.

## Open questions

None.
