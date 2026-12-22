# 08 Info Pages

Three PRs, one per category, each from an up-to-date `epic/i18n` after 05–07:
`feature/i18n-info-finance` (12 pages), `feature/i18n-info-aviation` (12),
`feature/i18n-info-fitness` (4). The aviation PR may be split again if it gets too large.

## Goal

Translate the 28 `Info.tsx` pages: section titles (`ReportSection title`), headings
(`TypographyH3`), paragraphs, lists, worked examples, the disclaimer paragraph (already a key from 03) and the `ReportSource` link text.

## Strings and sources

- `app/(calculators)/(<category>)/<x>-calculator/Info.tsx`. Note from 03: these have no
  `'use client'` but are imported by their `Calculator.tsx`, so they render on the client
  (`useTranslations`, not `getTranslations`), and their namespaces reach the client provider.
  Recheck the approach below before starting.
  40–110 lines each; the longest are aviation (turn performance, crosswind, weight and balance) and
  calories burned (lists all 15 activities with MET values and Compendium codes).
- Content types: plain paragraphs; paragraphs with inline elements (`&apos;`, `<strong>`, inline
  links, formulas with `×`, `÷`, `√`, sub/superscripts); bulleted lists; worked examples with
  numbers and units in prose (`3,180 ft`); source titles and page numbers (FAA handbooks, ICAO,
  Compendium, Investopedia); the `ReportSource` `text` prop.
- Namespaces `infoFinance`, `infoAviation`, `infoFitness` (server only; not sent to the client
  provider, see 01).

## Options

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
  `infoAviation.cloudBase.rule.heading`, `infoAviation.cloudBase.rule.p1`, ...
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
2. `messages/{en,fi,sv}/info<Category>.json`.
3. `docs/plans/i18n/00-epic.md` checklist (tick 08 after the third PR).
4. Fitness PR: the calories burned activity list takes its names from
   `fitness.options.fitnessActivities.<value>` (07); then remove `fitnessActivities[].label` (kept
   only for this page) and its assertion in `lib/utils.test.ts`.

## Completeness check

- `messages/messages.test.ts` passes (keys, no empty values, same ICU arguments and rich-text tags
  in every locale).
- No literal prose left in the touched `Info.tsx` files (patterns in 03); only components, keys and
  proper names in `t.rich` tag mappings.
- Every number and unit in `fi`/`sv` matches the English message (reviewer checks the values
  side by side; a test may compare the digit sequences of each message with `en`, ignoring
  separators).
- Manual check in `fi` and `sv`: every Info page of the category, links open the same sources,
  layout at 320 px (long Finnish compounds may need `break-words`; `ReportSource` overflow at 320 px
  is a known issue).

## Acceptance criteria

- Every Info page of the category renders in the selected language with the same structure,
  values and sources as in English; `en` unchanged.
- Lint, typecheck, format check and tests pass.

## Open questions

None (Decided 2, 4 and 5 in `00-epic.md` matter most here).
