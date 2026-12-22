# 08 Info Pages

Three PRs, one per category, each from an up-to-date `epic/i18n` after 05–07:
`feature/i18n-info-finance` (12 pages), `feature/i18n-info-aviation` (12),
`feature/i18n-info-fitness` (4). The aviation PR may be split again if it gets too large.

## Goal

Translate the 28 `Info.tsx` pages: section titles (`ReportSection title`), headings
(`TypographyH3`), paragraphs, lists, worked examples, the disclaimer paragraph (already a key from 03) and the `ReportSource` link text.

## Strings and sources

- `app/(calculators)/(<category>)/<x>-calculator/Info.tsx`. Since the finance PR every Info page
  is a server component passed from `page.tsx` to `Calculator` as `children` (see Rendering).
  Until then they were imported by their `Calculator.tsx` and rendered on the client (found in 03).
  40–110 lines each; the longest are aviation (turn performance, crosswind, weight and balance) and
  calories burned (lists all 15 activities with MET values and Compendium codes).
- Content types: plain paragraphs; paragraphs with inline elements (`&apos;`, `<strong>`, inline
  links, formulas with `×`, `÷`, `√`, sub/superscripts); bulleted lists; worked examples with
  numbers and units in prose (`3,180 ft`); source titles and page numbers (FAA handbooks, ICAO,
  Compendium, Investopedia); the `ReportSource` `text` prop.
- Namespaces `infoFinance`, `infoAviation`, `infoFitness` (server only; `getClientMessages` keeps
  every `info*` namespace out of the client provider, see Rendering).

## Rendering (decided in the finance PR, applies to all 28 pages)

Measured before the finance PR (`wc -c`):

- The root `NextIntlClientProvider` had no props, so it sent all 11 namespaces of the locale to
  the client: `en` 29,303 B, `fi` 29,748 B, `sv` 29,549 B.
- English Info prose (imports, tags and JSX expressions stripped): finance 12,179 B, aviation
  26,653 B, fitness 5,645 B, 44,477 B in total. `infoFinance.json` came out at 13,294 B (`en`),
  13,336 B (`fi`) and 13,770 B (`sv`), about 1.1× the prose, so all `info*` namespaces would be
  about 49 KB per locale.

Options:

- **(a) Render Info on the server (chosen).** `page.tsx` renders `<Calculator><Info /></Calculator>`;
  `Calculator.tsx` takes `children` and renders them where `<Info />` was. `Info.tsx` can be async
  with `getTranslations` (like `BackButton`). The root provider gets
  `messages={getClientMessages(await getMessages())}`, which drops every namespace starting with
  `info` (tested per locale in `i18n/messages.test.ts`). Each page sends only its own rendered
  Info, and Info's JSX left the client chunks (`.next/static` no longer contains Info text).
  Files: 28 `page.tsx`, 28 `Calculator.tsx`, `app/layout.tsx`, `i18n/messages.ts` + test.
  Without precedent, accepted by the owner: the explicit `messages` prop on the root provider,
  and `ReportSection`/`ReportSource` rendering on the server through next-intl's server
  `useTranslations` (react-server export, checked in `node_modules`).
- (b) Nested `NextIntlClientProvider` with the page's own info messages: use-intl's
  `IntlProvider` replaces the parent's messages (`messages === void 0 ? prevContext?.messages :
messages`), so either all client messages are sent twice or `Calculator` merges `useMessages()`
  with picked messages passed as a prop. More plumbing and new patterns; Info stays in the bundle.
- (c) Keep as is: every page, including the landing page, would send about 78 KB of messages
  per locale instead of about 29.5 KB, growing with every calculator; 01 required keeping `info*`
  off the client.

The structural change (a) was made for all 28 calculators in the finance PR; aviation and
fitness Info pages stay English (with `calculatorDisclaimers`) until their PRs, which only change
`Info.tsx`, the messages and `i18n/messages.ts`.

## Options (message format)

- **(a) Messages with `t.rich`**: each paragraph is one key; inline elements are tags
  (`<strong>…</strong>`, `<link>…</link>`) mapped to components in `Info.tsx`. The JSX keeps the
  structure, messages keep the text **(recommended)**: same mechanism as the rest of the app, and
  the completeness test (keys, arguments and tags) covers it.
- (b) One component per locale (`Info.fi.tsx`, `Info.sv.tsx`) chosen by `getLocale()`: easiest to
  write long prose, but the completeness test can't see it, structure drifts between languages, and
  every later fix is made three times.
- (c) Markdown/MDX files per locale: needs a new dependency (MDX) and a new pattern.

## Approach (with option a)

- Keys follow the page structure: `infoAviation.cloudBase.title`,
  `infoAviation.cloudBase.rule.heading`, `infoAviation.cloudBase.rule.p1`, ... Finance uses
  `<id>.title`, `<id>.p1…` and `<id>.takeaway1…`; the shared "Key Takeaways" heading is
  `infoFinance.keyTakeaways` at the namespace root.
- `Info.tsx` is async: `getTranslations('info<Category>')` for its text and
  `getTranslations('common')` for `disclaimers.<category>`. Plain text uses `t`; `t.rich` only where
  a paragraph has inline elements (none in finance).
- Numbers inside prose (`3,180 ft`, `5.4 °F`) are written in the message as text in the
  translation's own style or as arguments, following Decided 2 in `00-epic.md`. Values that
  the calculator outputs are quoted exactly as in English (they come from verified sources and
  tests); only their number format may change.
- Source titles, page numbers and quoted text from sources follow Decided 4 in `00-epic.md`.
  Translations must not change what a source is cited as saying; when a rule of thumb is
  paraphrased, the cited value and page stay the same.
- English messages are copied verbatim, so `en` renders exactly as before (compare the rendered
  text before and after in the PR).

## Files to create or change

1. The `Info.tsx` files of the category.
2. `messages/{en,fi,sv}/info<Category>.json`; the namespace in `loadMessages` and `Messages`
   (`i18n/messages.ts`). `getClientMessages` already drops it from the client provider.
3. `docs/plans/i18n/00-epic.md` checklist (tick 08 after the third PR).
4. Fitness PR: the calories burned activity list takes its names from
   `fitness.options.fitnessActivities.<value>` (07); then remove `fitnessActivities[].label` (kept
   only for this page) and its assertion in `lib/utils.test.ts`.
5. Last of the three PRs: remove `calculatorDisclaimers` from `constants/data.ts` once no Info page
   reads it, and update `AGENTS.md` (Conventions, aviation step 7, fitness section) and
   `docs/plans/_template.md`.

## Completeness check

- `messages/messages.test.ts` passes (keys, no empty values, same ICU arguments and rich-text tags
  in every locale).
- No literal prose left in the touched `Info.tsx` files (patterns in 03); only components, keys and
  proper names in `t.rich` tag mappings.
- Every number and unit in `fi`/`sv` matches the English message (reviewer checks the values
  side by side; a test may compare the digit sequences of each message with `en`, ignoring
  separators). Check message values, not the files: keys such as `p1` contain digits.
- Manual check in `fi` and `sv`: every Info page of the category, links open the same sources,
  layout at 320 px (long Finnish compounds may need `break-words`; `ReportSource` overflow at 320 px
  is a known issue).

## Finance PR (`feature/i18n-info-finance`, done)

Commits: rendering for all 28 calculators (Rendering above), the finance translations, docs.

### English fixes

`en` is the old JSX text verbatim (`&apos;` → `'`, `&quot;` → `"`) except these owner-approved
fixes (a script compared the old JSX text with the `en` messages: exactly these 6 differ):

- Investment time: "want to rach" → "want to reach".
- Dollar-cost averaging: "on the their portfolios" → "on their portfolios".
- Break-even point: "stop being unprofitable and starts to earn" → "…and start to earn".
- P/E ratio: "Companies with no earnings or are losing money" → "…or that are losing money".
- Annualized return: "(Initial Value - Ending Value)" → "(Ending Value - Initial Value)"; in
  `fi`/`sv` the words follow the form labels ("Loppuarvo - Alkuarvo", "Slutvärde - Startvärde").
- Dividend yield: "The reciprocal of the dividend yield is the dividend payout ratio" → "…is the
  price-to-dividend ratio" (the current Investopedia page no longer has the sentence; the
  reciprocal of dividend/price is price/dividend).

"What is Probability?" keeps its lowercase "is" (owner decision).

### Translations

The texts are in `messages/<locale>/infoFinance.json` (compound interest reviewed by the owner as
a sample; Swedish still needs the native review in Decided 5). Terms follow `finance.json` and
`calculators.json`:

| en                                      | fi                                                           | sv                                                             |
| --------------------------------------- | ------------------------------------------------------------ | -------------------------------------------------------------- |
| Key Takeaways                           | Keskeiset asiat                                              | Viktiga punkter                                                |
| compound interest; compounding period   | korkoa korolle; pääomitusjakso                               | ränta på ränta; kapitaliseringsperiod                          |
| simple interest; principal              | yksinkertainen korko; pääoma                                 | enkel ränta; kapital                                           |
| annualized return; geometric average    | vuotuinen tuotto; geometrinen keskiarvo                      | årlig avkastning; geometriskt medelvärde                       |
| present / future value; discount rate   | nykyarvo / tuleva arvo; diskonttauskorko                     | nuvärde / framtida värde; diskonteringsränta                   |
| time horizon                            | sijoitushorisontti                                           | placeringshorisont                                             |
| breakeven point; breakeven analysis     | kannattavuusraja; kannattavuusanalyysi                       | nollpunkt; nollpunktsanalys                                    |
| markup; cost price                      | kate; hankintahinta                                          | påslag; kostnadspris                                           |
| broker; dealer; broker-dealer           | välittäjä; kauppias; välittäjä-kauppias                      | mäklare; handlare; mäklare-handlare                            |
| P/E ratio; EPS; forward / trailing P/E  | P/E-luku; osakekohtainen tulos; ennuste-P/E / toteutunut P/E | P/E-tal; vinst per aktie; framåtblickande / historiskt P/E-tal |
| dollar-cost averaging; lump sum         | keskihintamenetelmä; kertasijoitus                           | genomsnittskostnadsmetoden; engångsinvestering                 |
| enterprise value; market capitalization | yritysarvo; markkina-arvo                                    | företagsvärde; börsvärde                                       |
| liquidation price / level; margin call  | likvidaatiohinta / -taso; lisävakuusvaatimus                 | likvidationspris / -nivå; krav på ytterligare säkerhet         |
| margin account                          | marginaalitili                                               | marginalkonto                                                  |
| dividend yield; price-to-dividend ratio | osinkotuotto; P/D-luku                                       | direktavkastning; P/D-tal                                      |
| utilities; consumer staples             | yleishyödylliset palvelut; päivittäistavarat                 | kraftförsörjning; dagligvaror                                  |

Kept as they are: Investopedia, Wikipedia, Britannica, P/E, EPS, PV, FV, EV, BEP, "constant dollar
plan", "broker-dealer" and "margin call" in parentheses, master limited partnership and business
development company. Finnish and Swedish use ”…” quotation marks.

### Completeness check results

- `messages/messages.test.ts` and `i18n/messages.test.ts` pass (85 keys per locale).
- Every message renders through use-intl's `createTranslator` exactly as written (apostrophes and
  quotes are literal).
- Case-sensitive `grep -E` on the 12 finance `Info.tsx` files:
    - `>[^<>{}]*[A-Za-z]{2,}[^<>{}]*<`: no matches.
    - `(label|placeholder|title|aria-label|header|alt|text)="[A-Za-z]`: only `text="Investopedia"`
      (11) and `text="Wikipedia"` (1), source titles (Decided 4).
    - Prose-only lines `^[[:space:]]*[A-Za-z&][^<>{}=;]*$`: only `return (` (12).
    - `&(apos|quot);` and `calculatorDisclaimers`: no matches.
- Message values with digits: 0 in `en`, `fi` and `sv` (finance Info prose has no numbers).
- After `npm run build`, `.next/static` contains no Info text (checked with a compound interest,
  a Finnish and a crosswind sentence); it is only in `.next/server`.
- Manual check in `fi` and `sv` by the owner (no dev server was started).

## Acceptance criteria

- Every Info page of the category renders in the selected language with the same structure,
  values and sources as in English; `en` unchanged.
- Lint, typecheck, format check and tests pass.

## Open questions

None (Decided 2, 4 and 5 in `00-epic.md` matter most here).
