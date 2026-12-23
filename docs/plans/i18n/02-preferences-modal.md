# 02 Preferences Modal

> Changed later (`feature/theme-in-preferences-modal`): the theme moved into the General tab,
> `ThemeToggler` was removed, the saved theme is the user's choice instead of `resolvedTheme`, and
> the form uses `createUserPreferencesSchema` (`createPreferencesFormSchema` was removed).

Branch: `feature/preferences-modal` (from an up-to-date `epic/i18n`, after 01).

## Goal

Add the language setting without adding a nav button. The units modal
(`components/Nav/UnitPreferencesModal.tsx`, SlidersHorizontal button) becomes a **Preferences**
modal with two tabs: **General** (Language, Currency) and **Units** (the unit fields as they are
now). The currency button (`PreferredCurrencyToggler`) is removed from the nav. One Save for the
whole modal.

## Options considered

- **(a) Preferences modal with tabs, currency moved in, theme stays a button — chosen** (this
  plan).
- (b) Also move theme into the modal — rejected: switching theme is a one-click action today and
  would take three clicks plus Save.
- (c) A separate language button in the nav — rejected: adds a fifth nav control, the opposite of
  "not more crowded".

## Nav

Today the right-hand group is always visible: `UnitPreferencesModal`, `PreferredCurrencyToggler`,
`ThemeToggler`, then `UserAccountNav` (avatar) or `LoginModal` (a "Login" button from `md`, a
hamburger menu below `md`). The text links ("Calculators", "Pricing", "Billing Portal") are
`hidden md:flex` and live in the avatar/hamburger dropdown on small screens. The logo text is
`hidden xs:block`, so below 480 px only the 34 px logo image shows.

After this PR: `Preferences` (SlidersHorizontal), `ThemeToggler`, avatar or Login/hamburger.

At 320 px (`px-6` leaves 272 px; icon buttons are `h-10 w-10` with `gap-2`):

```text
Before (184 px of buttons):
| [logo]          [⚙][¤][☀][☰] |

After (136 px of buttons):
| [logo]              [⚙][☀][☰] |

⚙ Preferences   ¤ currency (removed)   ☀ theme   ☰ hamburger (signed out) or avatar (signed in)
```

- `components/Nav/index.tsx`: remove `PreferredCurrencyToggler`; render `PreferencesModal`.
- The SlidersHorizontal button's sr-only text becomes "Set preferences" (key `nav.setPreferences`).
- Removing the currency button also removes the at-a-glance currency indicator; the currency stays
  visible in every currency input (`NumberInputWithIcon iconType="currency"` shows
  `CurrencyIcon`).
- `components/Nav/PreferredCurrencyToggler.tsx` is deleted (its only use is the nav).
  `CurrencyIcon` stays (used by `NumberInputWithIcon`).

## Tabs pattern (reused)

`components/ui/tabs.tsx` as used in
`app/(calculators)/(finance)/compound-interest-calculator/BreakdownControls.tsx` (lines 120–151):

```tsx
<Tabs
	value={tab}
	onValueChange={(value) => setTab(value as 'general' | 'units')}
	className="w-full"
>
	<TabsList className="w-full h-11">
		<TabsTrigger value="general" className="w-full">
			…
		</TabsTrigger>
		<TabsTrigger value="units" className="w-full">
			…
		</TabsTrigger>
	</TabsList>
</Tabs>
```

Breakdown uses controlled `Tabs` with only `TabsList`/`TabsTrigger`, and the parent
(`Breakdown.tsx` line 112) renders the chart or the table by the selected value. The app doesn't
use `TabsContent` or `forceMount` anywhere. The modal follows Breakdown: `const [tab, setTab] =
useState<'general' | 'units'>('general')` and `{tab === 'general' ? <General fields> : <Units
fields>}` below the tab list.

## Modal

- Component: rename `UnitPreferencesModal.tsx` to `components/Nav/PreferencesModal.tsx` (same
  structure: `Dialog`, `DialogContent className="max-h-[90vh] overflow-y-auto"`, `DialogHeader`,
  `Form`, Save `Button type="submit" className="w-full"`).
- Title: "Preferences" (key `preferences.title`). Tabs: "General", "Units" (`preferences.general`,
  `preferences.units`). Field labels "Language", "Currency" (`preferences.language`,
  `preferences.currency`). These keys and `nav.setPreferences` are translated in this PR:

    | Key                    | en              | fi              | sv                  |
    | ---------------------- | --------------- | --------------- | ------------------- |
    | `preferences.title`    | Preferences     | Asetukset       | Inställningar       |
    | `preferences.general`  | General         | Yleiset         | Allmänt             |
    | `preferences.units`    | Units           | Yksiköt         | Enheter             |
    | `preferences.language` | Language        | Kieli           | Språk               |
    | `preferences.currency` | Currency        | Valuutta        | Valuta              |
    | `nav.setPreferences`   | Set preferences | Muuta asetuksia | Ändra inställningar |

    The tab labels are short enough for two tabs at 320 px (`TabsTrigger` is `whitespace-nowrap`).
    The unit labels, the select placeholders and the error toast stay English until 03.

- **General tab:**
    - Language: `Select` like the unit fields, options from `locales`, each shown in its own
      language (`localeNames`, 01). Placeholder "Select a language".
    - Currency: `Select`, options from `currencies` as text, `` `${name} (${CODE})` `` ("Euro
      (EUR)"), like the unit option labels ("Knots (kt)"). No `CurrencyIcon`: an icon inside a
      `SelectItem` has no precedent, and its sr-only name would repeat the visible name.
      Placeholder "Select a currency".
    - The two fields share a `FormGroup` (side by side from `xs:`), like the unit pairs.
- **Units tab:** the current unit fields unchanged (`unitQuantities` in `FormGroup` pairs).
- `handleOpenChange(true)`: `form.reset({ locale, currency, units })` and `setTab('general')`.

## Form and Save

- One `useForm<IPreferencesFormData>` over `{ locale, currency, units }` with
  `zodResolver(preferencesFormSchema)`, where `preferencesFormSchema =
userPreferencesSchema.omit({ theme: true })` in `schemas/index.ts` (+ test) and
  `IPreferencesFormData` is inferred in `types/calculations.ts`. Unit fields use nested names
  (`units.speed`).
- `onSubmit(values)`: close the modal; if nothing changed, return. Otherwise apply each changed
  value (`setCurrency`, `setUnits` only when a unit changed, since a new `units` object reruns the
  unit conversion in open calculators, and `setLocale` from `useLanguage`, which writes the cookie
  and calls `router.refresh()`), then, when signed in, one
  `updateUserPreferences({ sessionStatus, theme: resolvedTheme || 'system', locale, currency,
units })`. The theme is sent as the units modal sent it; a stored `system` theme becomes `light`
  or `dark` this way (pre-existing, not changed here).
- One error toast for the whole save (English source: "Something went wrong while saving your
  preferences. Please try again"; replaces the separate unit and currency messages).

## Hidden tab content

The inactive tab's fields are not rendered (as with Radix `TabsContent`, which unmounts inactive
content unless `forceMount` is set). Checked behaviour:

- **Values are kept.** `useForm` uses the default `shouldUnregister: false`, so unmounted fields
  keep their values in the form state; Save submits all fields.
- **Validation covers both tabs.** `zodResolver` validates the whole values object, not only the
  mounted fields.
- **Errors in the hidden tab are not visible.** `FormMessage` of an unmounted field isn't
  rendered, and react-hook-form's focus on the first error can't focus a field that isn't on
  screen, so Save would seem to do nothing. The error is shown again once the user opens that
  tab.
- **When it can happen.** Every field is a `Select` with fixed options, so an error only appears
  when a store holds an invalid value (e.g. edited localStorage); `useUnits`' `merge` already fills
  missing unit quantities and the locale comes from `parseLocale`.
- **Precedent for the invalid callback:** `hooks/useCalculator.ts` line 210,
  `form.handleSubmit(startIfFormIsValid, () => toast.error('Invalid field values'))`.

Switching to the tab with the first error has no precedent; it is decided (see Decided below).

## Files to create or change

1. `components/Nav/PreferencesModal.tsx` (renamed from `UnitPreferencesModal.tsx`).
2. `components/Nav/index.tsx`; delete `components/Nav/PreferredCurrencyToggler.tsx`.
3. `schemas/index.ts` + test: `preferencesFormSchema`; `types/calculations.ts`:
   `IPreferencesFormData`.
4. `lib/preferences.ts` + test: `PreferencesTab`, `getPreferencesTab`.
5. `messages/{en,fi,sv}/preferences.json`, `messages/{en,fi,sv}/nav.json` (keys above);
   `i18n/messages.ts` (`Messages`, `loadMessages`). The completeness test requires `fi` and `sv`
   values; they are reviewed as in Decided 5 of `00-epic.md`.
6. `AGENTS.md`: replace `Nav/UnitPreferencesModal.tsx` (units button + modal) with
   `Nav/PreferencesModal.tsx`; mention that the currency is set there. "Units modal" becomes the
   Preferences modal there and in `docs/adding-a-calculator.md`.
7. `docs/plans/i18n/00-epic.md` checklist.

## Tests

- `schemas/index.test.ts`: `preferencesFormSchema` accepts valid values without a theme, drops a
  theme, rejects an invalid locale, currency and unit (path `units.speed`) with their messages,
  and rejects missing fields.
- `lib/preferences.test.ts`: `getPreferencesTab(errors)` returns General when `locale` or
  `currency` has an error (also when `units` has one too, since General fields come first in the
  schema), Units when only `units` has one, General without errors. No component tests.

## Acceptance criteria

- At 320 px the nav shows the logo and three buttons without overlap, signed in and signed out;
  at `md` and above as today without the currency button.
- Changing only the language, only the currency, only a unit, or all three with one Save works for
  guests (survives reload) and signed-in users (stored in `User.preferences`).
- Switching tabs keeps unsaved changes in the other tab; closing without Save discards them.
- Lint, typecheck, format check, tests and build pass.

## Decided

1. **Errors in the hidden tab** (Decided 7 in `00-epic.md`): in the `handleSubmit` invalid
   callback, `setTab(getPreferencesTab(errors))` switches to the tab of the first error
   (`units.*` → Units, else General); the error message then renders. No toast.
