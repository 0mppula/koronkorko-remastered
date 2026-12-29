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
fitness Info pages stayed English (with `calculatorDisclaimers`) until their PRs, which only change
`Info.tsx`, the messages and `i18n/messages.ts`. Fitness is the last one.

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
  a paragraph has inline elements (none in finance; calculator links in aviation, `<link>…</link>`
  mapped to `next/link` with the existing classes, link text inflected in the message).
- Numbers inside prose (`3,180 ft`, `5.4 °F`) stay exactly as in English, in the en-US format the
  reports use (Decided 2 in `00-epic.md`); so do unit symbols, formulas, variable symbols,
  abbreviations and quoted calculator output (`1 h 30 min`). Spelled-out unit words (knots, hours)
  and "p." ("s.") are translated; Finnish case endings follow a colon (`1,000 ft:n`, `QNH:sta`).
- Source titles and page numbers follow Decided 4 in `00-epic.md` (Finnish inflects a title with a
  generic word: "FAA Pilot's Handbook of Aeronautical Knowledge -käsikirjan mukaan"). Quotations
  from English sources are paraphrased without quotation marks in `fi`/`sv`. Translations must not
  change what a source is cited as saying; the cited value and page stay the same.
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
   reads it, and update `AGENTS.md` (Conventions, fitness section; the finance and aviation lines
   were updated in their PRs) and `docs/plans/_template.md`.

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
a sample; checked again in 12). Terms follow `finance.json` and
`calculators.json`:

| en                                      | fi                                                           | sv                                                             |
| --------------------------------------- | ------------------------------------------------------------ | -------------------------------------------------------------- |
| Key Takeaways                           | Keskeiset asiat                                              | Viktiga punkter                                                |
| compound interest; compounding period   | korkoa korolle; pääomitusjakso                               | ränta på ränta; kapitaliseringsperiod                          |
| simple interest; principal              | yksinkertainen korko; pääoma                                 | enkel ränta; kapital                                           |
| annualized return; geometric average    | vuotuinen tuotto; geometrinen keskiarvo                      | annualiserad avkastning; geometriskt medelvärde                |
| present / future value; discount rate   | nykyarvo / tuleva arvo; diskonttauskorko                     | nuvärde / framtida värde; diskonteringsränta                   |
| time horizon                            | sijoitushorisontti                                           | placeringshorisont                                             |
| breakeven point; breakeven analysis     | kannattavuusraja; kannattavuusanalyysi                       | nollpunkt; nollpunktsanalys                                    |
| markup; cost price                      | voittolisä; hankintahinta                                    | påslag; kostnadspris                                           |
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

## Aviation PR (`feature/i18n-info-aviation`, done)

Commits: the aviation translations, docs. Changed: the 12 aviation `Info.tsx`,
`messages/{en,fi,sv}/infoAviation.json`, `i18n/messages.ts`.

### Keys

Shared headings at the root (`keyTerms`, `howItIsCalculated`, `enteringTheInputs`); per page
`<id>.title`, `<id>.p1`, then one object per section in page order with `heading` (unless shared),
`p1…` and `item1…` (`crosswind.whyTheyMatter.item1`, `descentPlanning.examples.heading`). 156
keys per locale. Five messages use `t.rich` with a `<link>` tag: `trueAirspeed.keyTerms.item3`,
`timeSpeedDistance.groundspeed.p1`, `heading.trueHeading.p1`, `heading.windDirection.p1`,
`descentPlanning.groundspeed.p1`.

### English fixes

`en` is the old JSX text verbatim except these owner-approved fixes (a script compared the old
JSX text with the `en` messages block by block: exactly these 2 of 191 differ):

- Crosswind: "Every aircraft has a maximum demonstrated crosswind component" → "Most aircraft have
  a maximum demonstrated crosswind component in their flight manual".
- Density altitude: "the wing produces less lift at the same indicated airspeed" → "the wing needs
  a higher true airspeed to produce the same lift" (at the same IAS the lift is the same). Checked
  in the PHAK (FAA-H-8083-25C): p. 4-4 lists less lift in thin air, p. 11-16 says the aircraft
  takes off at the same IAS as at sea level but at a greater TAS.

### Translations

The texts are in `messages/<locale>/infoAviation.json` (true airspeed reviewed by the owner as a
sample; checked again in 12). Terms follow `aviation.json` (06),
`units.json` and `calculators.json`; the owner changed IAS to "mittarinopeus". Terms new in the
Info pages. 12 decided the uncertain ones, with sources; the words are now kept in the glossaries
[fi](../../glossary/fi.md) and [sv](../../glossary/sv.md):

| en                                                   | fi                                                                             | sv                                                                                           |
| ---------------------------------------------------- | ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| Key Terms; How It Is Calculated; Entering the Inputs | Keskeiset käsitteet; Näin se lasketaan; Arvojen syöttäminen                    | Viktiga begrepp; Så beräknas det; Att ange värdena                                           |
| aircraft / airplane / glider                         | ilma-alus / lentokone / purjelentokone                                         | luftfartyg / flygplan / segelflygplan                                                        |
| crosswind / headwind component                       | sivutuulikomponentti / vastatuulikomponentti                                   | sidvindskomposant / motvindskomposant                                                        |
| maximum demonstrated crosswind component             | suurin osoitettu sivutuulikomponentti                                          | högsta demonstrerade sidvindskomposant                                                       |
| wind angle; E6B flight computer                      | tuulikulma; E6B-navigointilaskin                                               | vindvinkel; navskivan E6B                                                                    |
| true / magnetic north                                | maantieteellinen / magneettinen pohjoinen                                      | rättvisande / magnetisk nord                                                                 |
| isogonic lines / agonic line; compass rose           | isogonit / agoninen viiva; kompassiruusu                                       | isogoner / agonisk linje; kompassros                                                         |
| indicated airspeed; airspeed indicator               | mittarinopeus; ilmanopeusmittari                                               | indikerad fart; fartmätare                                                                   |
| position error; POH; AFM/POH                         | asennusvirhe; lentokäsikirja (POH); (AFM/POH)                                  | positionsfel; flyghandbok (POH); (AFM/POH)                                                   |
| impact pressure; recovery factor; ram rise           | kokonaispaineen ja staattisen paineen ero; palautumiskerroin; (engl. ram rise) | skillnaden mellan totaltrycket och det statiska trycket; återvinningsfaktor; (eng. ram rise) |
| ICAO / International Standard Atmosphere             | ICAO:n / kansainvälinen standardi-ilmakehä                                     | ICAO:s / internationella standardatmosfären                                                  |
| station pressure; ideal gas law; tropopause          | asemapaine; ideaalikaasun tilanyhtälö; tropopaussi                             | stationstryck; allmänna gaslagen; tropopausen                                                |
| visual / instrument flight rules; run-ups            | näkölentosäännöt / mittarilentosäännöt; koekäyttö                              | visuellflygregler / instrumentflygregler; motorprov                                          |
| (un)saturated; cumulus; stratus; frontal clouds      | kyllästymätön / kyllästynyt; kumpupilvet; sumupilvet; rintamapilvet            | omättad / mättad; cumulusmoln; stratusmoln; frontmoln                                        |
| best glide speed; windmilling propeller              | paras liitonopeus; tuulimyllynä pyörivä potkuri                                | bästa glidfart; propeller som drivs runt av fartvinden                                       |
| coordinated level turn; standard gravity             | koordinoitu vaakakaarto; normaaliputoamiskiihtyvyys                            | koordinerad sväng i horisontalplanet; standardtyngdacceleration                              |
| datum; moment index; empty weight; CG envelope       | perustaso; momentti-indeksi; tyhjämassa; CG-rajakaavio                         | referensplan; momentindex; tommassa; CG-diagram                                              |
| cross-country flight / leg; rule of thumb; 3° path   | matkalento / osuus; nyrkkisääntö; 3°:n liukupolku                              | distansflygning / etapp; tumregel; 3°-glidbana                                               |

Kept as they are: source titles (FAA handbooks, Aviation Formulary), abbreviations (also CG where
`en` uses it, "Mach"), the mnemonic "east is least, west is best" (introduced as an English
mnemonic in ”…”). The three turn performance quotes are paraphrased in `fi`/`sv`. Wikipedia
language links that were opened support Kumpupilvi, Kansainvälinen standardi-ilmakehä, Eranto,
Eksymä, Pitot-putki, Tropopaussi (fi) and Kompassros, Standardatmosfär, Glidtal, Lastfaktor,
Magnetisk deviation, Pitot-rör, Tropopausen, Fartmätare (sv); Swedish "stall" follows
`aviation.json`.

### Completeness check results

- `messages/messages.test.ts` and `i18n/messages.test.ts` pass (156 keys per locale).
- Every message renders through use-intl's `createTranslator` (`t`, or `t.markup` for the five
  `<link>` messages) exactly as written; the five rich messages also render with React
  (`renderToStaticMarkup`) with the link text inside the link and no warnings.
- Case-sensitive `grep -E` on the 12 aviation `Info.tsx` files (finance patterns): no JSX text;
  attributes only the 12 `ReportSource` titles (`text="FAA …"`); prose-only lines only `return (`
  (12); no `&apos;`, `&quot;` or `calculatorDisclaimers`.
- Message values with digits: 55 in each locale. A script compared each `fi`/`sv` value with `en`:
  the same number tokens (separators included), the same number + unit symbol tokens and the same
  set of abbreviations: no differences (252 numbers, 127 number + unit tokens).
- After `npm run build`, `.next/static` contains no aviation Info text (checked with `en`, `fi` and
  `sv` sentences and `infoAviation`); it is only in `.next/server`.
- Manual check in `fi` and `sv` by the owner (no dev server was started).

## Fitness PR (`feature/i18n-info-fitness`, done)

Commits: the fitness translations, the cleanup, docs. Changed: the 4 fitness `Info.tsx`,
`messages/{en,fi,sv}/infoFitness.json`, `i18n/messages.ts`; cleanup in `constants/data.ts` and
`lib/utils.test.ts`; docs in `AGENTS.md`, `docs/adding-a-calculator.md`, `docs/plans/_template.md`.

### Keys

The shared "Accuracy" heading is `accuracy` at the root; per page `<id>.title`, `<id>.p1`, then one
object per section in page order with `heading` (unless shared), `p1…` and `item1…`
(`oneRepMax.formulas.item1`, `caloriesBurned.whatIsAMet.heading`). 42 keys per locale. No `t.rich`:
the fitness pages have no links. The calories burned activity list maps `fitnessActivities` to
`caloriesBurned.activities.item` (`{activity}: {met} METs (code {code})`): the name from
`fitness.options.fitnessActivities.<value>` (`getTranslations('fitness')`), `met.toFixed(1)` and
the code string.

### English fixes

`en` is the old JSX text verbatim except this owner-approved fix (a script compared the old JSX
text with the `en` messages block by block, the activity list expanded to its 15 items: exactly 1
of 65 blocks differs):

- One-rep max: "below 10 reps, Epley gives a slightly higher estimate" → "from 2 to 9 reps, …" (at
  1 rep the calculator shows the weight lifted for both formulas).

Kept (owner decision): heart rate zones "divide the range up to your maximum heart rate" (the
Zones section gives the exact percentages).

### Translations

The texts are in `messages/<locale>/infoFitness.json` (one-rep max shown to the owner as a sample;
checked again in 12). Terms follow `fitness.json` (07),
`units.json`, `calculators.json` and the aviation Info pages ("How It Is Calculated"). Terms new in
the Info pages (12 decided the uncertain ones, see the glossaries):

| en                                             | fi                                                            | sv                                                 |
| ---------------------------------------------- | ------------------------------------------------------------- | -------------------------------------------------- |
| one-rep max; number of reps                    | ykkösmaksimi (1RM); toistomäärä                               | maxlyft (1RM); antal repetitioner                  |
| heart rate zone; zone 1                        | sykealue; alue 1                                              | pulszon; zon 1                                     |
| very light / light / moderate / hard / maximum | erittäin kevyt / kevyt / kohtalainen / raskas / maksimaalinen | mycket lätt / lätt / måttlig / hård / maximal      |
| heart rate reserve (Karvonen method)           | sykereservi (Karvosen menetelmä)                              | pulsreserv (Karvonens metod)                       |
| standard deviation; maximal exercise test      | keskihajonta; maksimaalinen rasituskoe                        | standardavvikelse; maximalt arbetsprov             |
| MET (metabolic equivalent)                     | MET (metabolinen ekvivalentti)                                | MET (metabol ekvivalent)                           |
| work / resting metabolic rate                  | työn aikainen aineenvaihdunta / lepoaineenvaihdunta           | ämnesomsättning under arbete / i vila              |
| Compendium code; major heading                 | Compendium-koodi; pääluokka                                   | Compendium-kod; huvudkategori                      |
| mile; minutes per mile                         | maili; minuuttia maililla                                     | engelsk mil; minuter per engelsk mil               |
| decimal minutes; minutes box; unit preferences | desimaaliminuutit; minuuttikenttä; yksikköasetukset           | decimalminuter; minutfältet; enhetsinställningarna |

Kept as they are: formulas, numbers (en-US), unit symbols, 1RM, MET, bpm, kcal, HRmax, the formula
and author names (Epley, Brzycki, Tanaka, Monahan, Seals, Karvonen, Polar; Finnish inflects them
as `calculators.json` does: Epleyn, Karvosen), the Compendium and its title, and the `ReportSource`
titles. "METs" is "MET" in `fi`/`sv`. Wikipedia language links that were opened: fi "Metabolinen
ekvivalentti"; the sv article on the one-rep max is titled "1RM" (the owner chose "maxlyft (1RM)").

### Cleanup

- `calculatorDisclaimers` removed from `constants/data.ts`. A missing `en` text in
  `common.disclaimers` is a type error in `CalculatorDisclaimer` (checked by renaming the key).
- `fitnessActivities[].label` removed. The `fitnessActivities` test keeps the English names and
  checks them against `fitness.options.fitnessActivities` only.
- Case-sensitive `grep` over `app components constants hooks i18n lib messages schemas types`:
  no `calculatorDisclaimers`; `fitnessActivities`/`getFitnessActivity` only read `value`, `met` and
  `compendiumCode`; `label` in `constants/data.ts` only in `fuelTypes`. In the docs, only earlier
  plans (aviation, fitness, i18n 00/03/07/08) still mention `calculatorDisclaimers`, as history.

### Completeness check results

- `messages/messages.test.ts` and `i18n/messages.test.ts` pass (42 keys per locale).
- Every message renders through use-intl's `createTranslator` exactly as written
  (`caloriesBurned.activities.item` with sample arguments).
- Case-sensitive `grep -E` on the 4 fitness `Info.tsx` files (finance patterns): no JSX text;
  attributes only the 4 `ReportSource` titles (`Wikipedia` 2, `Compendium of Physical Activities`,
  `NIST Guide to the SI, Appendix B.9`); prose-only lines only `return (` (4) and the ICU argument
  lines `met: met.toFixed(1),` and `code: compendiumCode,`; no `&apos;`, `&quot;`,
  `calculatorDisclaimers` or `label`.
- Message values with digits: 21 in each locale. A script compared each `fi`/`sv` value with `en`:
  the same number tokens, the same number + unit symbol tokens and the same abbreviations and names
  (stems, so inflected names match): no differences (112 numbers, 50 number + unit tokens).
- After `npm run build`, `.next/static` contains no fitness Info text (checked with `en`, `fi` and
  `sv` sentences, `infoFitness`, the old "METs (code" text and an English activity label); it is only
  in `.next/server`.
- Manual check in `fi` and `sv` by the owner (no dev server was started).

## Acceptance criteria

- Every Info page of the category renders in the selected language with the same structure,
  values and sources as in English; `en` unchanged.
- Lint, typecheck, format check and tests pass.

## Open questions

None (Decided 2, 4 and 5 in `00-epic.md` matter most here).
