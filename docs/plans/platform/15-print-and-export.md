# 15 Print and spreadsheet

- Branch: `feature/print-and-export` (from an up-to-date `epic/super-app`, PR into it) · Size: M
- Depends on: 13, 14 · Can run alongside: 16
- Status: not started

Uses the rows and tables of point 11 of the [shared design](00-epic.md).

## Goal

Any result can be printed on a clean page, or saved as a PDF with the browser. Premium users can
download any result as a spreadsheet.

## Decisions

- **Printing uses the browser.** No PDF library.
- **Printing is free, the spreadsheet is premium.** The compound interest spreadsheet stays as it
  is: free when signed in (default D3).
- **The printed page always carries the notice of its area**, the date and the address. A sheet of
  paper has no context of its own.
- **`json-as-xlsx` stays**, loaded on demand.

## Scope

Two items in the actions menu, a print layout, one export function.

## Out of scope

- PDF files made by the app, logos on printed pages, CSV, exporting many calculations at once
  ("download my data" does that).

## Print

- "Print" calls `window.print()`. It is disabled without a report.
- `app/globals.css`, `@media print`: hide `header`, `footer`, the form, the menus, `ToTop`, toasts,
  the Info section and buttons. Light colours, no shadows, no fixed heights. Rows and tables don't
  break in the middle (`break-inside: avoid`), table headings repeat.
- Mark what to hide with Tailwind's `print:hidden`, what only appears on paper with
  `hidden print:block`.
- `components/Report/PrintHeader.tsx` (only on paper): calculator name, name of the saved
  calculation if there is one, date, address without `#` and parameters.
- `hidden` rows (13) are printed, as the paper must show all inputs.
- A comparison (14) is printed in landscape if it has more than two columns.
- Charts: Recharts draws to the screen width. Give it a fixed width of 680 px while printing
  (`beforeprint` and `afterprint`), otherwise it is cut off.

## Spreadsheet

`lib/exportReport.ts`, pure: `createSheets({ rows, tables, sheetName })` returns the input for
`json-as-xlsx`.

- Sheet 1: label, value as a number where `number` exists, and the text as shown. Then one sheet per
  table.
- `json-as-xlsx` finds columns by their label. Two columns with the same label lose one, so the
  function makes labels unique ("Weight", "Weight 2").
- Sheet names: at most 31 characters, without `: \ / ? * [ ]`, without an apostrophe at the start or
  end, not `History`, and unique. Anything else makes the library throw.
- Texts are cut at 32,000 characters. `NaN` and `Infinity` become an empty cell.
- Texts that begin with `=` stay text; the library doesn't write formulas.
- File name: `<calculator url>-<YYYY-MM-DD>.xlsx`.
- Free users see the item; it opens the limit window (11). Signed out: the same.

## Texts

In `common`: `print` "Print", `downloadSpreadsheet` "Download spreadsheet", `printedOn` "Printed on
{date}", `value` "Value", `asShown` "As shown". In `premium`: `limitSpreadsheet` "Spreadsheets of
every result are part of premium.", `features.allSpreadsheets`.

## Files to create or change

1. `lib/exportReport.ts` with tests.
2. `components/Form/actions/PrintAction.tsx`, `SpreadsheetAction.tsx`;
   `components/Report/PrintHeader.tsx`.
3. `app/globals.css` and `print:hidden` in the layout, the form container and the Info pages.
4. `BreakdownChart.tsx` (print width).
5. `constants/data.ts`, messages in every language, `AGENTS.md`.

## Test cases

`createSheets`:

- A name of 40 characters is cut to 31; `Weight/Balance: 1` loses the forbidden characters; two
  tables with the same title get different names; `History` is changed.
- Two columns "Weight" become "Weight" and "Weight 2".
- `number: 0` is written as 0, not as empty. `NaN` is empty.
- A station named `=1+1` arrives as the text `=1+1`.

## Acceptance criteria

- Print one calculator per area, weight and balance with 20 stations, and a comparison of four, from
  Chrome, Firefox and Safari on A4: nothing is cut off, no empty second page, the notice is on it.
- Dark mode prints dark text on white.
- Open the file in Excel or Numbers: numbers are right-aligned and can be added up.
- Free and signed out: compound interest works as before.

## Open questions

None.
