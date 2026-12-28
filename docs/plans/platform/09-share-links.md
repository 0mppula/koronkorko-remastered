# 09 Share links and the actions menu

- Branch: `feature/share-links` (from an up-to-date `epic/super-app`, PR into it) · Size: M
- Depends on: 08 · Can run alongside: 10
- Status: not started

Points 13 to 15 of the [shared design](00-epic.md).

## Goal

A result can be sent as a link. Whoever opens it sees the same inputs and the same result, without
an account.

## Decisions

- **The inputs travel behind the `#` of the address.** Browsers don't send that part to the server,
  so body weight or debt never ends up in a server log.
- **A link is not a saved record.** It holds no name, id or user data. Saving after opening it makes
  a new save.
- **One menu for all extras** (default D7). Fill from a profile, compare, print and export are added
  to it later.
- **A link never changes the reader's settings.** Units stay as the reader has them. A finance link
  brings its currency for that result only.
- **Free for everyone**, signed out too.

## Scope

The menu, "Copy link", reading a link, the display currency, cleaning the addresses that analytics
sees, a step limit in two loops.

## Out of scope

- Short links stored on the server, preview pictures, sharing a comparison.

## The link

`https://…/<calculator>#s=<data>`, where data is base64url of the UTF-8 JSON:

```json
{ "v": 1, "f": { "…": "inputs in base units" }, "c": "eur" }
```

`c` only in finance. `f` goes through the same clean-up as saving (no `null`, no `rowId`).

`lib/shareLink.ts`, two pure functions:

- `createShareHash({ formData, currency })` returns a string, or `null` when it would be longer than
  16 KB.
- `parseShareHash(hash, defaultValues)` returns `{ formData, currency? } | null`:
    1. More than 16 KB, broken base64, broken JSON, or `v` other than 1: `null`.
    2. Keeps only keys of `defaultValues`; missing ones become `null` (`withMissingInputs`, 05).
    3. Lists: at most 20 rows, without `rowId`. Texts: at most 200 characters.
    4. `c` only if it is in `currencies`.

The form schema checks the values afterwards, through `openInputs` (08).

**Select values.** `depositFrequency`, `durationMultiplier`, `contributionFrequency` and
`compoundFrequency` are only checked as positive numbers. A crafted link with a frequency of
0.000001 days makes the calculation loop 365 million times and freezes the page. Two guards:

- `parseShareHash` takes an optional `allowedValues` map; a value that isn't in its list becomes
  `null`, and the form shows a field error. The compound interest and dollar cost average
  calculators pass the lists from `constants/data.ts`.
- The loops in `calculateDollarCostAverage` and `lib/createCounpoundInterestChartData.ts` stop after
  73,000 steps (200 years of daily deposits, the largest valid case).

Don't tighten the schemas: older saves could stop opening.

## `useCalculator` and the menu

`useCalculator` also returns:

```ts
actions: {
	calculatorId: CalculatorId;
	report: TReportProps | null;
	getInputs: () => TFormData; // base units, as shown now
	openInputs;
	fillInputs;
}
```

- The 28 `Calculator.tsx` pass `actions={actions}` to `FormControlsTop`. That is the only time these
  files change for a menu item.
- `components/Form/CalculatorActions.tsx`: a `DropdownMenu` behind an icon button ("More actions")
  next to "Reset". An item is a small component; the menu is hidden when it has none.
- **Copy link** is disabled until there is a result. If the clipboard is refused, a window shows the
  link in a read-only field, selected.
- For heart rate zones and calories burned, a window asks first (text below).

**Reading:** an effect reads `window.location.hash` once, removes it with `history.replaceState`,
then calls `openInputs`. A link and `?calculation=` together: the link wins.

## Display currency

`hooks/useDisplayCurrency.ts` returns the currency of the opened link (later also of the opened
save, finance/01), else the user's setting. The 11 finance reports, the breakdown,
`NumberInputWithIcon` and `ContributionToggleInput` read it instead of `useCurrencyStore`. It is
forgotten on reset, on close, and when the user changes their currency setting. While it differs
from the setting, a line above the report says so.

## Analytics

`app/[locale]/layout.tsx` renders `Analytics` through a small client component with `beforeSend`: it
removes the fragment and every query parameter except `category`. Search words (`q`) aren't sent
either.

## Texts

In `common`:

- `moreActions` "More actions"; `copyLink` "Copy link"; `linkCopied` "Link copied"; `linkCopyFailed`
  "Copy this link:"
- `linkTooLong`: "This calculation is too large for a link."
- `linkInvalid`: "This link is damaged or incomplete."
- `linkOpened`: "Opened from a link"
- `amountsInCurrency`: "Amounts in {currency}, from the link"
- `shareHealthTitle` "Share these values?"; `shareHealthText`: "The link contains the values you
  entered, such as age, heart rate or weight. Anyone with the link can read them."

## Files to create or change

1. `lib/shareLink.ts` with tests.
2. `lib/calculatorFns/finance.ts`, `lib/createCounpoundInterestChartData.ts`: the step limit, with
   tests.
3. `hooks/useCalculator.ts`, `hooks/useDisplayCurrency.ts`.
4. `components/Form/CalculatorActions.tsx`, `FormControlsTop.tsx`, the 28 `Calculator.tsx`.
5. The finance reports and inputs (display currency).
6. `components/WebAnalytics.tsx`, `app/[locale]/layout.tsx`.
7. `infoPrivacy`: a sentence about links. Messages in every language. `AGENTS.md`: the menu,
   `useDisplayCurrency`, `allowedValues`.

## Test cases

- Every calculator: create a link from its default values and read it back; the result is equal
  (`it.each` over all 28).
- Weight and balance with 20 rows and 30-character Arabic names: under 16 KB and read back
  unchanged.
- `''`, `#`, `#s=`, `#s=%%%`, base64 of `[]`, `null`, `5`, `{"v":2}`: `null`.
- Unknown keys, `__proto__` and `rowId` are gone. 21 rows: 20 are kept.
- `c: 'eur'` is kept, `c: 'xxx'` is dropped.
- `depositFrequency: 0.000001`: becomes `null`; the function itself returns within the step limit.
- `beforeSend`: `/x?calculation=1&category=finance#s=abc` becomes `/x?category=finance`.

## Acceptance criteria

- Copy a link in Chrome and open it in Firefox, signed out: same inputs, same result.
- The address bar shows no `#s=` after opening.
- With pounds as the setting, a link in euros shows euros and the setting is still pounds. Reset:
  pounds again.
- The browser's network panel shows no request that contains the inputs.
- Opening a link and saving makes a new save, also when the sender's calculation was a saved one.
- At 320 px the menu fits on the screen and works with the keyboard.

## Open questions

None.
