# 12 Translation checks

- Branch: `chore/translation-checks` (from an up-to-date `epic/super-app`, PR into it) · Size: M
- Depends on: nothing · Can run alongside: 10, 11
- Status: done

Part of the second wave of the [language epic](00-epic.md). 13, 14, 16 and every later plan with
texts use it.

## Goal

A language model can translate the app so well that nobody has to check it by hand: the process
finds mistakes, and tests make wrong numbers, units and formulas impossible.

## Decisions

- **Two separate passes.** One agent translates. A second one, started fresh, checks without seeing
  how the first one decided.
- **The glossary comes first**, so that a term has one translation everywhere.
- **What can be tested is tested.** A wrong number in a formula is worse than a clumsy sentence.
- **No human review is waited for.** Doubts are decided with sources and written into the glossary.
  A user can report a mistake through the contact link in the footer.

## Scope

The written process, a glossary per language, new message tests, and the open Finnish and Swedish
terms as the first use.

## Out of scope

- Translation software, a service, or a script that calls a model. The agents of the normal workflow
  do it.

## The process: `docs/translating.md`

1. **Glossary** `docs/glossary/<locale>.md`: a table with English term, translation, where it is
   used, source or "own choice", and forms to avoid. Areas: common words of the app, finance,
   aviation, fitness, everyday. At least every form label and report heading.
    - Aviation terms come from official texts in that language. Try the United Nations' term
      database UNTERM (it covers Spanish, Chinese and Arabic), ICAO's own language versions, and the
      national authorities. Only write "source" for a page that was opened.
    - Decide the tone: how to address the user, sentence case, quotation marks, spaces before units
      and `%`.
2. **Translate** one namespace at a time, in this order: `units`, `common`, `calculators`, areas,
   `validation`, the rest, `info*` last. Read the component that shows a text before translating it.
   Never translate from a third language.
3. **Run the tests.**
4. **Check** with a new agent. It gets the English file, the translated file, the glossary and the
   rules of `AGENTS.md`, and nothing else. For every text: is the meaning the same, is it natural,
   is it the glossary's term, does it fit a label or button? For Info pages, validation messages,
   notices, consent and privacy texts it first translates back to English and compares that. It
   writes a list: key, problem, better text.
5. **Correct** each point or write down why not. Then check the corrected texts once more.
6. **Look at it** in the browser: every page at 320 px and on a wide screen, for cut-off or
   overlapping text.

The pull request contains the list of step 4 with what was done, so that the owner can see that it
happened.

## The tests

Add to `messages/messages.test.ts`, for every language and text, after leaving out `{arguments}` and
`<tags>`:

| Check                   | Rule                                                                                                         | Differences when planned (fi / sv) |
| ----------------------- | ------------------------------------------------------------------------------------------------------------ | ---------------------------------- |
| Numbers                 | the same numbers, in any order                                                                               | 5 / 2 of 1,057                     |
| Symbols                 | the same count of `= × ÷ √ ≈ ≤ ≥ ± ° % ^`                                                                    | 0 / 1                              |
| Units and abbreviations | the same count of `kt`, `NM`, `ft`, `hPa`, `inHg`, `kg`, `TAS`, `QNH`, `ISA`, `1RM`, `MET`, … as whole words | a few, mostly "MET"                |
| Plural forms            | exactly the forms `Intl.PluralRules(locale)` uses for whole numbers                                          | –                                  |
| Leftover English        | a text of three or more words that equals the English one                                                    | list the allowed ones              |
| Invisible characters    | no zero-width or direction characters, except in `ar` ([16](16-arabic.md))                                   | –                                  |

- Formula names (Epley, Brzycki, Tanaka, Karvonen) are inflected in Finnish and Swedish ("Epleyn"),
  so check that the name begins a word, not that it is one.
- Exceptions stand in one list in the test file, each with a reason: for example "1" in "1RM" where
  English writes "one-rep max", and "6 months" where English writes "semi-annually".
- Arabic digits (٠–٩) and full-width digits (０–９) are errors in every language.
- Put the helpers into `lib/messageChecks.ts` with tests of their own.

## First use: Finnish and Swedish

- Write both glossaries from the message files.
- Close the open terms: every ⚑ in [08](08-info-pages.md), and the terms noted as uncertain in
  [06](06-aviation.md) and [07](07-fitness.md). Look for an official source; if there is none,
  choose, and write down why.
- Run steps 4 and 5 over all Finnish and Swedish texts. Expect small corrections, no rewriting.
- Update "Definition of done" of the first wave in [00-epic.md](00-epic.md): the two review lines
  are replaced by this.

### What came out of it

- Counted again: 1,195 texts in each language, about 11,800 English words. 13 exceptions cover every
  difference that is right.
- Six agents checked the texts (three per language) and found 125 points. Two more checked the 160
  corrected texts and found 14. All but five were followed, some with another word than proposed.
  The list with the decisions is in the pull request.
- 155 Finnish and 181 Swedish texts changed, all of them a word or a sentence. The largest group is
  aviation, which now uses the words of the EU rules and of the pilots' exams.
- One correction lost two sentences, because the point showed only the corrected one. The second
  check found it, and no test would have: `docs/translating.md` warns about it.
- Long Finnish and Swedish words ran over the edge of a narrow phone or were cut in the middle:
  page titles, names on the front page, headings of the explanations, values in reports. The sizes
  now follow the width of the screen, and `ReportGroup` breaks lines between words.

## Built differently

- **More symbols:** also `− + < > * ² ³ |`, and `/` beside a digit or a bracket. Elsewhere `/` is
  punctuation.
- **Abbreviations need no list:** every word with two or more capitals counts. Only units and names
  of formulas are listed.
- **An exception names what is missing and what is extra** in its text, for all checks together, so
  the rest of the text stays checked.
- **The parser** for ICU messages moved from `messages/messages.test.ts` to `lib/messageChecks.ts`.
- **Invisible characters** have no exception for `ar` yet; [16](16-arabic.md) adds it.

## Files to create or change

1. `lib/messageChecks.ts` and test; `messages/messages.test.ts`.
2. `docs/translating.md`, `docs/glossary/fi.md`, `docs/glossary/sv.md`.
3. Corrections in `messages/fi` and `messages/sv`.
4. `AGENTS.md`: a link to the process instead of "flag uncertain terms for the owner's review";
   `docs/adding-a-calculator.md`.

## Test cases

- "10 kt" against "100 kt": error. "1,852 m" against "1.852 m": error.
- "= 5/9 × (°F − 32)" with a missing "×": error.
- "٣" or "３": error.
- A Finnish text with only `other` in a plural: error, `one` is missing. A Chinese one with only
  `other`: fine.
- "Epleyn kaava" passes for "Epley formula".
- Every exception in the list is still needed (a stale one fails).

## Acceptance criteria

- `npm test` passes with the exceptions listed, and changing one digit in any Info text makes it
  fail.
- No ⚑ is left in the plans of the first wave.
- The pull request shows the checker's list and the decisions.

## Open questions

None.
