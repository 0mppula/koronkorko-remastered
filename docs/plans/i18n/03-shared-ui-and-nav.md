# 03 Shared UI and Nav

Branch: `feature/i18n-shared-ui` (from an up-to-date `epic/i18n`, after 02).

## Goal

Translate the components every page or calculator uses, so the category PRs (05–07) only handle
their own strings.

## Strings and sources

| Source                                                                                                                                         | Strings                                                                                                   | Rendered on                | Namespace     |
| ---------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | -------------------------- | ------------- |
| `components/Nav/index.tsx`                                                                                                                     | "Calculators", "Billing Portal"                                                                           | server (`getTranslations`) | `nav`         |
| `components/Nav/UserAccountNav.tsx`                                                                                                            | "Open user menu", "Calculators", "Pricing", "Billing Portal", "Sign out"                                  | client                     | `nav`         |
| `components/Nav/LoginModal.tsx`                                                                                                                | "Login", "Open menu", "Login to KoronKorko", "Continue with Google/Github", menu links, login error toast | client                     | `nav`         |
| `components/Nav/PremiumModal.tsx` + `plans` in `constants/data.ts`                                                                             | "Premium Pricing", "Upgrade to Premium", plan titles, prices text, features, buttons                      | client                     | `premium`     |
| `components/Nav/ThemeToggler.tsx`                                                                                                              | "Light", "Dark", "System", sr-only text                                                                   | client                     | `nav`         |
| `components/Nav/PreferencesModal.tsx` (02)                                                                                                     | remaining labels, select placeholders (`Select a ${quantity.value} unit`)                                 | client                     | `preferences` |
| `components/Modals/SaveCalculationModal.tsx`, `RenameCalculationModal.tsx`, `ImportCalculationModal.tsx`                                       | titles, "Calculation name", "Saves left {count}", "Cancel", "Save", import texts                          | client                     | `common`      |
| `components/Form/FormControlsTop.tsx`, `SubmitButton.tsx`, `BackButton.tsx`, `ContributionToggleInput.tsx`, `DynamicFormLabel.tsx`             | "Calculate", "Calculators", "Back to calculators", tooltips, sr-only texts                                | client                     | `common`      |
| `components/Report/ReportSource.tsx`, `CalculatorDisclaimer.tsx`; `calculatorDisclaimers`                                                      | "Learn more at", the three disclaimers                                                                    | client and server (Info)   | `common`      |
| `components/Footer.tsx/*` + `footerLinks`, `footerSocialMedia`                                                                                 | section titles, link texts, "Developed by", "Made in Finland"                                             | server                     | `footer`      |
| `components/providers/UserPreferencesProvider.tsx`                                                                                             | fetch error toast                                                                                         | client                     | `common`      |
| `lib/units.ts`: `unitQuantities[].label`, unit option `label`s                                                                                 | 11 quantity labels, ~28 unit labels (e.g. "Knots (kt)")                                                   | client (Preferences modal) | `units`       |
| `constants/data.ts`: `currencies[].name`, `pluralName`                                                                                         | 5 + 5                                                                                                     | client                     | `common`      |
| `lib/utils.ts` formatter words: `formatHoursMinutes`, `formatMinutesSeconds`, `formatHoursMinutesSeconds`, `formatHeartRate`, `formatCalories` | `h`, `min`, `s`, `bpm`, `kcal`                                                                            | client                     | `units`       |

Unit **symbols** (`kt`, `km/h`, `hPa`, `°C`, ...) stay as they are; only the descriptive labels are
translated.

## Approach

- Constants keep their `value`s; labels are looked up by value
  (``t(`units.speed.${option.value}`)``), so stored data and tests on values don't change. English
  `label`/`name` fields that are no longer read after this PR are removed in the same PR.
- `"Saves left {count}"` and similar use ICU arguments; plural forms where the noun changes with
  the count (`{count, plural, one {...} other {...}}`).
- Formatter words: formatters in `lib/utils.ts` stay locale-free. Either they take an optional
  `labels` argument (`formatHoursMinutes(minutes, { hours: 'h', minutes: 'min' })`, defaulting to
  today's English) or the words stay as they are if they are the same in all three languages
  (see Open questions). Existing tests stay; new tests cover passed labels.
- Server components use `getTranslations`, client components `useTranslations`.

## Example (marked as example, not a reviewed translation)

`messages/fi/common.json` (example):

```json
{ "cancel": "Peruuta", "save": "Tallenna" }
```

## Files to create or change

1. The components and constants listed above.
2. `messages/{en,fi,sv}/{common,nav,premium,preferences,footer,units}.json`.
3. `lib/utils.ts` + test only if formatter labels become parameters.
4. `docs/plans/i18n/00-epic.md` checklist.

## Completeness check

- `messages/messages.test.ts` (01) passes: same keys, no empty values, same arguments.
- No literal English left in the touched files: search them for JSX text and string props, e.g.
  `>[^<>{}]*[A-Za-z]{2,}[^<>{}]*<` and `(label|placeholder|title|aria-label|header)="[A-Za-z]`;
  every remaining hit is a proper name, a unit symbol or a code (listed in the PR description).
- Manual check in `fi` and `sv`: nav at 320 px and desktop, every dropdown and modal, footer,
  login and premium flows (texts only; Stripe and auth logic unchanged), save/rename/import.

## Acceptance criteria

- All listed strings render in the selected language; `en` is unchanged.
- No layout breaks with longer `fi`/`sv` strings at 320 px (nav dropdowns, modal buttons, tabs).
- Lint, typecheck, format check and tests pass.

## Open questions

1. **Duration and rate abbreviations** (`h`, `min`, `s`, `bpm`, `kcal`): keep the same symbols in
   all languages (**recommended**; `h`, `min`, `s` are SI symbols), or localize words like `bpm`
   (example: Finnish "lyöntiä/min") via a `labels` argument.
