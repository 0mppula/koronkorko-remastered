# 10 Body Profile

- Branch: `feature/body-profile` (from an up-to-date `epic/super-app`, PR into it) · Size: M
- Depends on: 09, [platform/12](../platform/12-profiles.md) · Can run alongside: aviation, 08, 11
- Status: not started

Adds the second type to [profiles](../platform/12-profiles.md), by the
[shared design](../platform/00-epic.md).

## Goal

A user enters their body values once and fills them into three fitness calculators.

## Decisions

- **One profile per user**, free. It is about the user, not about others.
- **Every field is optional.** The page asks for nothing that the calculators don't use.
- **The year of birth, not the birthday.** It is enough, and it says less about a person. The age
  may be wrong by one year until the birthday; the fill window shows the age, and the user can
  change it.
- **Consent of the kind `body` before the first save** (default D9). Withdrawing deletes the
  profile.
- **Always the newest values.** No history of weights: that would be a health diary.

## Scope

Type `body`, a section on `/profiles`, "Fill from body profile" in heart rate zones, calories burned
and energy needs.

## Out of scope

- Profiles for clients or family, values from devices, the training log's data, estimates from it.

## Data

`createBodyDataSchema(units, t)` in `schemas/fitness.ts`, with the limit constants of the
calculators:

| Field              | Limits                             | Fills                                             |
| ------------------ | ---------------------------------- | ------------------------------------------------- |
| `birthYear`        | whole; age 18 to 100 this year     | `heartRateZones.age`, `energyNeeds.age`           |
| `formula`          | `female`, `male`                   | `energyNeeds.formula`                             |
| `height`           | as energy needs                    | `energyNeeds.height`                              |
| `weight`           | as energy needs (the narrower one) | `caloriesBurned.bodyWeight`, `energyNeeds.weight` |
| `restingHeartRate` | 30 to 120                          | `heartRateZones.restingHeartRate`                 |
| `maxHeartRate`     | 100 to 230, above the resting one  | `heartRateZones.maxHeartRate`                     |

- The name of the record is fixed by the server ("Body profile" is a label, not stored text).
- The registry entry for `body`: `parseData`, `consent: 'body'`, limit `bodyProfiles` (1 for both
  plans). A second `POST` answers 409 with `code: 'profileExists'`; the page then loads the existing
  one.
- `getFillValues` gets today's year as an argument, so that it can be tested: `birthYear` becomes
  `age`. If the age is outside the calculator's limits, it isn't offered.

## UI

- `/profiles` has two sections: "Aircraft" and "Body". Someone who uses only one area isn't
  bothered: each section without data is one line with a button.
- The form has the fields above, "Save" and "Delete". The hint of the formula field is the one
  of 09.
- `restingHeartRate`: "Measure it in the morning before you get up."
- In the calculators: "Fill from body profile" in the actions menu, with the window of old and new
  values. Empty profile fields leave the form's value alone.
- After calculating with changed values the app doesn't offer to update the profile.

## Texts

In `profiles`: "Body", "Body profile", "Add body profile", "Year of birth", "Height", "Weight",
"Resting heart rate", "Maximum heart rate (measured)", "Fill from body profile", `bodyIntro` "Fill
in only what you want to reuse. You can delete it at any time.", `ageFromYear` "Age {age}, from your
year of birth. Correct it if your birthday is still ahead." The consent window is the existing one;
`consent.body.text` is extended to "This calculation or profile …" (the owner approves the change,
and `CONSENT_TEXT_VERSION` goes up only if the meaning changes; here it doesn't).

## Files to create or change

`schemas/fitness.ts`, `types/profiles.ts`, `lib/profiles/registry.ts`, `lib/profiles/fillMaps.ts`
with tests; the profiles page; `components/Form/actions/FillFromProfile.tsx`; messages; the privacy
page; `AGENTS.md`; the epic.

## Test cases

- Birth year 1996, year 2026: age 30 is offered. 2009: refused by the schema (17). A profile that
  turns 101: opens, but the age isn't offered.
- Every field at its smallest and largest value gives inputs that the calculators accept.
- `POST` twice at once: one profile. (Look again after saving, as for the limits; delete the newer
  one.)
- Without consent: 403. After withdrawing: the profile is gone, aircraft stay.
- Resting 80 and maximum 75: error on the maximum.
- Only the weight filled in: heart rate zones offers nothing and says so.

## Acceptance criteria

- Fill all three calculators from one profile, in kg/cm and lb/ft.
- Deleting the profile leaves saved calculations as they are.
- "Download my data" contains the profile.
- Signed out: the menu item opens the sign-in window.

## Open questions

None.
