# 14 Chinese

- Branch: `feature/chinese` (from an up-to-date `epic/super-app`, PR into it) · Size: L
- Depends on: 11, 12 · Can run alongside: 13
- Status: done

Follow `docs/translating.md` (12), which also has "What a new language needs". Part of
the second wave of the [language epic](00-epic.md) and the [shared design](../platform/00-epic.md).

## Goal

The whole app in Simplified Chinese at `/zh`.

## Decisions

- **Code `zh`, Simplified characters, the words of mainland China** (default D4).
  `<html lang="zh-Hans">` and `hreflang="zh-Hans"`, so that browsers choose the right shapes of the
  characters. The address stays `/zh`.
- **No Chinese web font.** A font with all characters is many times larger than the page. Every
  phone and computer that shows Chinese has a good one. Poppins stays for Latin letters and digits.
- **"你"**, not "您": it fits the short, friendly tone.
- **A space between Chinese and Latin letters or digits** ("输入 TAS"), except before `%`, `°` and
  Chinese punctuation. Full-width punctuation (，。：？) in sentences, half-width in formulas and
  numbers.
- **Digits are 0–9**, never 一二三 for values.
- **Italic text is not used** in Chinese; it looks broken.

## Scope

All namespaces, the glossary, the font settings, the difference between the language's code and its
`lang` value.

## Out of scope

- Traditional Chinese, a server in China, payment methods, a filing for hosting there. The site may
  be slow or unreachable in mainland China; that is accepted.

## Design

- `constants/data.ts`: `localeNames.zh: '简体中文'`, and `htmlLang: Record<Locale, string>`
  (`zh: 'zh-Hans'`, the others unchanged). The layout, `alternates.languages` and the sitemap use
  it.
- **Font** in `app/globals.css`:

    ```css
    :lang(zh-Hans) body {
    	font-family:
    		var(--font-poppins), 'PingFang SC', 'Microsoft YaHei', 'Noto Sans SC', sans-serif;
    }
    :lang(zh-Hans) em,
    :lang(zh-Hans) .italic {
    	font-style: normal;
    }
    ```

    The layout sets Poppins as a variable (`variable: '--font-poppins'`) instead of a class. Check
    that the other languages look the same as before.

- **Line breaks:** Chinese may break anywhere. Values with units must stay together
  (`whitespace-nowrap` on values that have it already; look at report rows and table cells).
- **Search:** no spaces between words, so `filterCalculators` must find a part of a word ("利率" in
  "复利利率计算器"). It compares with `includes` today; keep that and test it. The marking of
  matches must not split a character: use `Array.from`.
- **Names of saved calculations** have at most 30 characters; Chinese characters count as one each.
  Test 30 of them.
- **File names** of downloads use the address, not the title, so they stay plain.

| English             | Choose              | Not              |
| ------------------- | ------------------- | ---------------- |
| calculator          | 计算器              | –                |
| compound interest   | 复利                | –                |
| loan                | 贷款                | –                |
| crosswind           | 侧风                | –                |
| headwind / tailwind | 逆风 / 顺风         | –                |
| true airspeed       | 真空速（TAS）       | 真实空速         |
| density altitude    | 密度高度            | –                |
| weight and balance  | 重量与平衡          | –                |
| wind triangle       | 航行速度三角形      | –                |
| one-rep max         | 单次最大重量（1RM） | 最大单次重复重量 |
| pace                | 配速                | 速度             |

The glossary has all words, with sources for the aviation terms.

## Files to create or change

As in 13, with `messages/zh/` and `docs/glossary/zh.md`; also `app/[locale]/layout.tsx`,
`app/globals.css`, `lib/pageMetadata.ts`, `app/sitemap.ts`, and tests of `lib/filterCalculators.ts`.

## Test cases

The tests of 12 run by themselves. In addition:

- Plurals: every plural text has only `other`.
- No Traditional characters: a short list of common ones (計, 與, 資, 風, 飛, 機) doesn't appear.
- No full-width digits or letters.
- `filterCalculators`: "复利" finds compound interest; "crosswind" still finds the crosswind
  calculator.
- `hreflang` is `zh-Hans` and the address begins with `/zh`.
- A saved name with 30 Chinese characters comes back unchanged. The share link waits for
  [platform/09](../platform/09-share-links.md).

## Acceptance criteria

- Every page of the app in Chinese, no English left except the allowed names and abbreviations.
- Characters look right on a Mac, on Windows and on a phone; no empty boxes.
- The page downloads no extra font: compare the font files of `/` and `/zh`.
- Printing and the spreadsheet (if merged) show the characters.

## Built differently

- **One commit for all texts.** The tests of 12 want a folder for every language in `locales` and the
  other way round, and no English text left. Half a language can't pass them.
- **"单次最大重量（1RM）"** instead of "最大单次重复重量": a page with such a calculator uses it, and it
  is shorter. The other words of the table are the first suggestions.
- **Brackets after a Chinese word are full-width**, also around Latin letters: "真空速（TAS）".
- **Balanced headings.** Chinese may break after any character, so a heading often left a single one
  on its last line. `text-wrap-style: balance` prevents it for `h1` to `h3`. Not for `h4`: there it
  separated report values from their units.
- **`app/sitemap.ts` didn't change.** It takes its languages from `getLanguageUrls`, which uses
  `htmlLang`. Nothing in the app is italic today; the rule is there for later.
- **The saved name is tested, the share link isn't**, because share links don't exist yet.
- **UNTERM and the PDF files of the Chinese aviation authority could not be opened.** The aviation
  terms come from the regulations CCAR-91 and CCAR-121, an advisory circular and the syllabus and
  exam questions for pilots.
- **Looked at on a Mac only.** For Windows and phones the font list names their built-in Chinese
  fonts, but nobody has looked at the pages there.

## Open questions

None.
