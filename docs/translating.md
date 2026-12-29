# Translating the app

How the app gets a new language, and how new texts are translated. Nobody has to know the language:
two separate passes find the mistakes, and tests make wrong numbers, units and formulas impossible.

- The words of each language are in `docs/glossary/<locale>.md`.
- The rules for keys, arguments and namespaces are in `AGENTS.md` ("Translations").
- The tests are in `messages/messages.test.ts`, their code in `lib/messageChecks.ts`.

New texts of an existing language go through the same steps, only for those texts.

## What a new language needs

1. `docs/glossary/<locale>.md` (step 1) and `messages/<locale>/*.json`, one file per namespace
   (step 2). `i18n/messages.ts` finds them by the name of the folder.
2. `constants/data.ts`: the code in `locales` and the language's own name in `localeNames`, in the
   order en, fi, sv, es, zh, ar. The proxy, the sitemap, `hreflang`, the setting and the API follow
   from `locales`. A place that still misses the language is a type error (`Record<Locale, …>`).
   `htmlLang` has the code for browsers and search engines. It is the same as the locale unless the
   language has two ways of writing (`zh-Hans`). `localeDirections` says whether it is written from
   left to right or from right to left; the layout, the menus and the arrow keys follow from it.
3. `messages/messages.test.ts`: the tests run for the language by themselves. They want a folder for
   every language in `locales` and the other way round, and no English text left, so the settings and
   all the files go into one commit.
4. The tests with a list of languages: `lib/locale`, `lib/pageMetadata`, `lib/utils` (Compendium
   labels), `lib/filterCalculators` (search), `schemas/preferences`, `app/api/[calculations]/route`
   (the header `X-Locale`) and `proxy`. `getPluralProblems` in `lib/messageChecks.ts` knows the plural
   forms of every language already.
5. The lists of languages in `README.md`, `AGENTS.md` (also the generic validation messages and the
   percent sign) and `docs/adding-a-calculator.md`.
6. The font. Poppins has only Latin letters: a language with others needs a rule for them in
   `app/globals.css`, as `:lang(zh-Hans)` has.
7. The privacy page and the consent text say that the English text applies (`translationNote`). They
   are only translated: nobody asks the users again, and `privacyUpdatedAt` stays.

## 1. Glossary first

Write `docs/glossary/<locale>.md` before the first text. Copy the English column of an existing
glossary: it has every form label and report heading. Decide at the top of the file how the app
speaks to the user, upper and lower case, quotation marks, and spaces before units and `%`.

Every row has a source or "own choice":

- A source is a page that you opened and that uses the word in the same meaning. Read what the word
  means there: the Finnish "pilvikorkeus" looked like the cloud base and was the ceiling.
- Without a source, choose a plain word or say what the thing is, and write why.
- Never leave a doubt open for later.

Good sources:

- Aviation: the EU regulations exist in every EU language. `923/2012` (rules of the air),
  `965/2012` (air operations) and `1178/2011` (aircrew) define most terms. EUR-Lex refuses
  programs, but the Publications Office answers:

    ```sh
    curl -L -H 'Accept: application/xhtml+xml' -H 'Accept-Language: spa' \
      http://publications.europa.eu/resource/celex/32012R0923
    ```

    The language is `eng`, `fin`, `swe`, `spa` and so on. Find the English sentence first, then the same
    point in the other language.

- Aviation: exam questions and learning objectives of the country's aviation authority. They have the
  words pilots use, which can differ from the EU text.
- Aviation in Spanish: the sources at the end of `docs/glossary/es.md`. National rules that repeat
  ICAO's annexes (Spain's RD 57/2002, Bolivia's RAB 121) have ICAO's own words and can be opened.
- Aviation in Chinese: the sources at the end of `docs/glossary/zh.md`. The rules of the Chinese
  authority (CCAR-91, CCAR-121) open on the site of the Ministry of Transport, not on the authority's
  own.
- Aviation in Arabic: UNTERM, the term database of the United Nations, and ICAO's texts in the
  language. For Spanish and Chinese, a program could open neither. Look for national rules that
  repeat the annexes instead.
- Health and fitness: national guidelines and medical journals.
- Wikipedia in the language, through the language links of the English article, when nothing better
  opens.

## 2. Translate

One namespace at a time: `units`, `common`, `calculators`, then the areas (`finance`, `aviation`,
`fitness`, `everyday`), `validation`, the rest, and the long `info*` texts last.

- Read the component that shows a text before translating it. A label, a button and a table heading
  have different room and grammar.
- Translate from English, never from another translation.
- Numbers, units, formulas and abbreviations stay as they are. The tests check them.
- A term that isn't in the glossary goes there first.

## 3. Run the tests

`npx vitest run messages`. They compare every text with the English one:

| Check              | What has to be the same                                                                         |
| ------------------ | ----------------------------------------------------------------------------------------------- |
| Numbers            | the same numbers, in any order, written in the same way (`1,852`)                               |
| Symbols            | `= × ÷ √ ≈ ≤ ≥ ± ° % ^ − + < > * ² ³`, and `/` as a division                                    |
| Units, short names | `kt`, `NM`, `ft`, `hPa`, `kg`…, every word with two capitals (TAS, 1RM, E6B), and formula names |
| Plural forms       | exactly the forms the language has for whole numbers                                            |
| Leftover English   | no text of three words or more that is still the English one                                    |
| Characters         | only the digits 0–9, and no invisible characters                                                |

A difference is a mistake until you can say why it is right. Then it goes into `exceptions` in the
test file, with exactly what differs and the reason. An exception that is no longer needed fails.

## 4. Check with a new agent

Start a new agent that hasn't seen the translation being made. Give it only the English file, the
translated file, the glossary and the rules under "Untranslated text and terminology" and
"Formatting" in `AGENTS.md`. Don't tell it how anything was decided. About 300 short texts, or one
or two `info*` files, are enough for one agent.

Ask it to answer for every text:

- Does it mean the same? Is anything missing or added?
- Would a native speaker write it so?
- Is every term the one in the glossary?
- Does it fit a label or a button?

For Info pages, validation messages, notices, consent and privacy texts it first translates the text
back into English without looking at the original, then compares the two. This finds changed
meanings that a well written sentence hides.

It returns a list: the key, the problem, a better text. It changes nothing itself.

## 5. Correct

Go through the whole list. Correct each point, or write why not. A point about a term is decided in
the glossary and then changed everywhere. A new agent checks the corrected texts once more.
A point may show only the corrected sentence of a long text: check that no other sentence got lost.

The pull request shows the list and what was done about each point.

## 6. Look at every page

Open every page in the language, at 320 px and on a wide screen. Look for texts that are cut off,
overlap, or push something out of its place, and for words cut in the middle by a line break. Long
labels and names are the usual reason. Chinese may break after any character: look there for a single
character on the last line, and for a value that is separated from its unit.

Look at every select with each of its choices: a text that doesn't fit ends in “…”, and two choices
can then look the same. Shorten the words, not the letters.
