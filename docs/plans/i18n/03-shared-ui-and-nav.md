# 03 Shared UI and Nav

Branch: `feature/i18n-shared-ui` (from an up-to-date `epic/i18n`, after 02).

## Goal

Translate the components every page or calculator uses, so the category PRs (05–07) only handle
their own strings.

## Strings and sources

| Source                                                                                                                                       | Strings                                                                                                                | Rendered on                            | Namespace      |
| -------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------- | -------------- |
| `components/Nav/index.tsx`                                                                                                                   | "Calculators", "Billing Portal"                                                                                        | server (async, `getTranslations`)      | `nav`          |
| `components/Nav/UserAccountNav.tsx`                                                                                                          | "Open user menu", "Calculators", "Pricing", "Billing Portal", "Sign out"                                               | client                                 | `nav`          |
| `components/Nav/LoginModal.tsx`                                                                                                              | "Login", "Open menu", "Login to KoronKorko", "Continue with Google/Github", menu links, login error toast              | client                                 | `nav`          |
| `components/Nav/PremiumModal.tsx` + `plans` in `constants/data.ts`                                                                           | "Pricing", "Premium Pricing", "Upgrade to Premium", plan titles, intervals, features, buttons                          | client                                 | `premium`      |
| `components/Nav/ThemeToggler.tsx`                                                                                                            | "Light", "Dark", "System", sr-only text, save error toast                                                              | client                                 | `nav`          |
| `components/Nav/Logo.tsx`, `components/Footer.tsx/Logo.tsx`                                                                                  | logo alt text; the nav's "Premium" label                                                                               | client                                 | `common`/`nav` |
| `components/Nav/PreferencesModal.tsx` (02)                                                                                                   | select placeholders, save error toast                                                                                  | client                                 | `preferences`  |
| `components/Modals/SaveCalculationModal.tsx`, `RenameCalculationModal.tsx`, `ImportCalculationModal.tsx`                                     | titles, tooltips, sr-only texts, "Calculation name", "Saves left {count}", "Calculations {count}", "Cancel", "Save"    | client                                 | `common`       |
| `components/Form/FormControlsTop.tsx`, `SubmitButton.tsx`, `ContributionToggleInput.tsx`, `NumberInputWithIcon.tsx`, `HoursMinutesInput.tsx` | "Calculate", tooltips, sr-only texts ("Percent", "Minutes", Deposit/Withdraw, currency plural name)                    | client                                 | `common`       |
| `components/Form/BackButton.tsx`                                                                                                             | "Calculators", "Back to calculators"                                                                                   | server (async, rendered by `page.tsx`) | `common`       |
| `components/Report/ReportSection.tsx`, `ReportSource.tsx`, `CalculatorDisclaimer.tsx`                                                        | default title "Summary", "Learn more at", the three disclaimers                                                        | client (see Findings)                  | `common`       |
| `components/Footer.tsx/index.tsx` + `footerLinks`, `footerSocialMedia`                                                                       | section titles, translatable link texts, social aria-labels, "Developed by", "Made in Finland", "All rights reserved." | server (async, `getTranslations`)      | `footer`       |
| `components/ToTop.tsx`, `components/ui/dialog.tsx`                                                                                           | sr-only "Scroll to the top of the page", "Close"                                                                       | client                                 | `common`       |
| `components/providers/UserPreferencesProvider.tsx`                                                                                           | fetch error toast                                                                                                      | client                                 | `common`       |
| `lib/units.ts`: quantity and unit option labels                                                                                              | 11 quantity labels, 28 unit labels                                                                                     | client (Preferences modal)             | `units`        |
| `constants/data.ts`: currency names (`CurrencyIcon` and `ContributionToggleInput` sr-only text)                                              | 5 names + 5 plural names                                                                                               | client                                 | `common`       |

`DynamicFormLabel.tsx` has no text of its own. Unit **symbols** (`kt`, `km/h`, `hPa`, `°C`, ...)
and the formatter abbreviations in `lib/utils.ts` (`h`, `min`, `s`, `bpm`, `kcal`) stay the same in
all languages (decided); `lib/utils.ts` formatters are unchanged.

## Approach

- Constants keep their `value`s; labels are looked up by value. English fields that are no longer
  read are removed: unit `label`s in `lib/units.ts` (`UnitOption.label`, `unitQuantities[].label`),
  `currencies[].name`/`pluralName` and `getCurrencyName` in `lib/utils.ts`, `plans[].title`/
  `interval`/`actionLabel`. `calculatorDisclaimers` stays: the Info pages read it until 08.
- Constants without a `value` get a camelCase `id` for the lookup: `footerLinks` sections,
  `footerSocialMedia` entries, and the footer links that need translating (proper-name links such
  as Next.js or Investopedia keep `text`; the footer shows `t(\`links.${id}\`)`when a link has an
id).`plans[].features` are keys (`premium.features.<key>`); titles and intervals come from
`premium.plans.<period>`. `plans`is now`as const`.
- Unit labels: `units.quantities.<quantity>` and `units.options.<quantity>.<value>`, each option
  message `"<name> ({symbol})"` with the symbol passed in, so symbols can't be translated and
  English stays "Knots (kt)". The option key is built from two values, so the modal casts it to the
  message key type (`Parameters<typeof tUnits>[0]`); `lib/units.test.ts` checks that every quantity
  and option has an English label with `({symbol})`.
- Unit select placeholder: one key, "Select a unit" (decided; replaces `` `Select a ${quantity} unit` ``).
- ICU arguments: `savesLeft`/`calculationCount` (`{count}`), `importNamed`/`deleteNamed` (`{name}`,
  user text). No plurals needed.
- Server components (`Nav/index.tsx`, `Footer.tsx/index.tsx`, `BackButton`) are async and use
  `getTranslations`; everything else uses `useTranslations`.

## Preferences modal fixes (02 follow-up)

- Currency options render as the removed nav dropdown did: the markup copied from
  `PreferredCurrencyToggler` (`<CurrencyIcon className="mr-2" />` + `<span>{CODE}</span>`), inside
  `<span className="flex items-center">`, because Tailwind makes SVGs blocks and a `SelectItem`
  puts its children in an inline span (the dropdown item was `flex items-center`). The currency
  name is only `CurrencyIcon`'s sr-only text (`common.currencies.<code>.name`).
- The modal is pinned to the top so switching tabs only changes its height downwards:
  `top-[5vh] translate-y-0 max-h-[90vh] overflow-y-auto` plus
  `data-[state=open]:!slide-in-from-top-0 data-[state=closed]:!slide-out-to-top-0`, so it fades
  and zooms like the other dialogs instead of sliding. `components/ui/dialog.tsx` keeps its classes.

## Translations

The `en`/`fi`/`sv` texts are in `messages/<locale>/{common,nav,preferences,premium,footer,units}.json`
(reviewed by the owner before implementing; Swedish still needs the native review in Decided 5).
Aviation unit terms (Momenttivarsi/Hävarm, Maamailit/Engelska mil, Pystynopeus/Vertikalhastighet)
stay open for 06 (official terminology).

## Findings

- Every `Info.tsx` is imported by its `Calculator.tsx` (`'use client'`), so the Info pages and the
  report components render on the client, not the server. `ReportSource` therefore uses
  `useTranslations`, and 08 can't keep `info*` namespaces out of `NextIntlClientProvider` while the
  Info pages stay inside the calculators.

## Files changed

1. The components above, `components/CurrencyIcon.tsx`, `constants/data.ts`, `lib/units.ts` +
   test, `lib/utils.ts`, `i18n/messages.ts`.
2. `messages/{en,fi,sv}/{common,nav,preferences,premium,footer,units}.json`.
3. `docs/plans/i18n/00-epic.md` checklist, `AGENTS.md`.

## Completeness check

- `messages/messages.test.ts` (01) passes: same keys, no empty values, same arguments.
- Searched the 24 touched component files for `>[^<>{}]*[A-Za-z]{2,}[^<>{}]*<`,
  `(label|placeholder|title|aria-label|header|alt)="[A-Za-z]`, `toast.(error|success)('…` and lines
  with only words: no matches except the proper names "KoronKorko" (footer heading and nav logo
  text), "Omar Kraidié" and "Kraidie Consulting Oy".
- Manual check in `fi` and `sv`: nav at 320 px and desktop, every dropdown and modal, footer,
  login and premium flows (texts only; Stripe and auth logic unchanged), save/rename/import.

## Acceptance criteria

- All listed strings render in the selected language; `en` is unchanged except the unit select
  placeholder ("Select a unit").
- No layout breaks with longer `fi`/`sv` strings at 320 px (nav dropdowns, modal buttons, tabs).
- Lint, typecheck, format check, tests and build pass.
