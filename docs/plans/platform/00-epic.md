# Epic: Platform and shared design

Branch: `epic/super-app`, one for all areas · Plans: `docs/plans/platform/` · Order of all areas:
[roadmap](../00-roadmap.md)

## Goal

Turn a collection of calculators into one app: one account, one set of data, tools that work
together, and a cheap, safe way to add the next calculator. This file holds the design that every
plan of the second wave builds on, in all areas. Plans refer to it as "shared design, point N".

**When a plan needs something else, change this file first**, in the same pull request, so that the
next plan starts from the truth. When merged code and this file differ, the code is right: update
the file.

## Decided by the owner

- O1 The app becomes a super app that is both **broader** (more categories and calculators in one
  place) and **deeper** (money, flying and training each grow from calculators into a real tool),
  with one account and one set of data. Merging the owner's other apps was not chosen.
- O2 Add **Arabic, Chinese and Spanish**. An LLM translates; nobody reviews by hand; expense does
  not matter. Don't add native review or cost as a condition anywhere.
- O3 The language goes in the URL first, then the languages are added, Arabic last because of its
  layout. This replaces Decided 1, 3 and 5 of the i18n epic.
- O4 A plan file for every feature, so that agents can implement them one by one.
- O5 One epic branch for all of them: `epic/super-app`, created from `master` on 2026-12-28. It is
  merged into `master` once, when every plan is done. Only platform/02 also goes into `master` on its
  own, because the live version needs its fixes.

## Defaults (the owner can change them)

- D1 Aviation tools stay **training tools**. The notice "For training and educational use only. Not
  for flight planning or navigation." does not change. New aviation tools show it above the form
  too, print it, and never give a go/no-go verdict.
- D2 Stripe products, prices and the webhook do not change. One premium plan covers all areas. What
  a plan includes is defined in one file (platform/11).
- D3 **Nothing that is free today becomes paid.** That includes the compound interest spreadsheet
  export, which only needs signing in. The table "Free and premium" below is binding.
- D4 Chinese is Simplified Chinese (`zh`). Spanish is neutral Spanish (`es`) with "tú". Arabic is
  Modern Standard Arabic (`ar`) with Western digits (0-9), because values are typed and formatted
  that way.
- D5 Every plan is one branch from the up-to-date epic with a PR into the epic. (A plan may say "one
  PR per area" when it is split.) Apart from platform/02, nothing goes live before the end (O5). If
  the live version needs a fix earlier, that is a small `fix/` branch from `master` with a PR into
  `master`.
  Then bring the epic up to date (ask before merging or rebasing). Every merged plan leaves the epic
  working, so that the last merge holds no surprises.
- D6 One area at a time: finance, then aviation, then fitness. Areas don't touch each other's files,
  so they can run side by side, but the owner has to check every PR by hand.
- D7 A first-time visitor to a calculator sees only the form, the result and the explanation. Extras
  (copy link, fill from a profile, compare, print, export) sit in **one actions menu**. No dashboard
  that mixes areas.
- D8 The owner approves the English text of the privacy page and the consent questions. The other
  languages are translations made like every other text, and say that the English text applies if
  they differ.
- D9 Heart rate zones, calories burned, energy needs, the body profile and the training log hold
  health-related data. Saving them needs consent. Calculating without saving never does. One-rep max
  and running pace calculations are not marked.

## Vocabulary

- **Area** = the existing category value: `finance`, `aviation`, `fitness`, and new `everyday`.
  Code, URLs and plan folders use these values; names in the UI come from `calculators.categories`.
  Don't introduce `money`, `flying` or `training` as identifiers.
- **Calculator**: a form plus a report, listed in `constants/calculators.ts`. The practice
  navigation log and the financial plan are calculators in this sense: they reuse `useCalculator`,
  `FormControlsTop`, saving and opening.
- **Profile**: entered once and used by several calculators (an aircraft, a body profile).
- **Log entry**: a dated record (a lift, a run).
- **Open** a calculation: load all its inputs and calculate (the code calls this "import" today).
  **Fill**: put some values into the form.

## Free and premium

| What                                          | Free                        | Premium              |
| --------------------------------------------- | --------------------------- | -------------------- |
| Every calculator, share links, printing       | yes                         | yes                  |
| Saved calculations per calculator             | 3 (as today)                | unlimited (as today) |
| Aircraft                                      | 1                           | unlimited            |
| Body profile                                  | 1                           | 1                    |
| Training log entries, their list and download | unlimited                   | unlimited            |
| Progress charts                               | the last 3 months           | all time             |
| Results compared side by side                 | 2                           | 4                    |
| Spreadsheet export                            | compound interest, as today | every report         |
| Practice problems, METAR fill                 | yes                         | yes                  |
| Download my data, delete account, consent     | yes, never premium          | yes                  |

When premium ends, nothing is deleted or hidden: everything can be opened, renamed, edited, exported
in "download my data" and deleted. Only creating new things is refused while the user is at or over
the free limit. Limits on compare, charts and spreadsheet export exist only in the browser and can
be bypassed; that is accepted.

## Architecture

### Save API (platform/04 and 05)

1. **URLs of the save API do not change.** `app/api/[calculations]/route.ts` and
   `app/api/[calculations]/[id]/route.ts` replace the 56 route files. Static routes keep winning
   over the dynamic one: `/api/auth/*`, `/api/webhooks/stripe`, `/api/calculations`,
   `/api/profiles`, `/api/log-entries`, `/api/account`, `/api/consents`, `/api/metar`.
2. **`lib/api/handleRequest.ts`** (server only) is used by every new route:
    ```ts
    // 401 without a signed-in user, 400 with the first message for a ZodError, 500 otherwise.
    handleRequest(run: (context: { user: { id: string; plan?: Plan }; t: ValidationTranslator }) => Promise<Response>): Promise<Response>
    // 413 above 64 KB, 400 for invalid JSON or anything but an object.
    readJsonBody(req: Request): Promise<Record<string, unknown>>
    ```
    A record that disappears while it is changed (Prisma's `P2025`) gives 404, not 500. The user id
    must be a 24-character hex string, otherwise the answer is 401. **Never put `session?.user.id`
    in a `where`**: Prisma drops `undefined` filters, so the query would reach every user's records
    (proven).
3. Order in a handler: known calculator (else 404), signed in (else 401), body, zod, limit, save. A
   malformed id, a missing record and another user's record all give the same 404.
4. **Registry** `lib/calculations/registry.ts` (server only):
   `Record<CalculatorId, CalculationRegistryEntry>`, so a calculator without an entry is a type
   error. `CalculatorId = (typeof calculators)[number]['id']` lives in `constants/calculators.ts`.
   An entry has `store`, `parseFormData(formData, t)` and optionally `consent: ConsentKind`
   (platform/07) and `savesCurrency: true` (finance/01). Names from the request are looked up in the
   `calculators` list, never as object keys.
5. **Two kinds of store, one interface** (`lib/calculations/stores.ts`): `count`, `findMany`,
   `findOldestIds(userId, limit)`, `create`, `update`, `remove`, `removeAll(userId)` (for
   transactions), `findAllAsStored(userId)` (for the download, also when Prisma can't read a
   record), and `findSummaries(userId)` from platform/08, always scoped by `userId: string`.
    - The 28 existing calculators keep their own Prisma models and data:
      `createModelStore(db.crosswindCalculation)`. No migration.
    - **Every new calculator uses one shared collection** and adds no Prisma model, route file or
      API constant: `createSharedStore('loan')`. Every query of that store also filters by
      `calculator`, and the store sets it itself.
      `model Calculation { id, userId, calculator String, name String, formData Json, currency String?, createdAt, updatedAt, user relation (onDelete: Cascade), @@index([userId, calculator]) }`
6. **What is stored** is what zod returns, never the request body. One helper, `toStoredFormData`,
   leaves out `null`, `undefined` and `rowId`, also inside rows.
7. **Free-plan limit** (platform/04): count before saving. For a free user look again after saving,
   at the ids of the oldest `limit + 1` records (by `createdAt`, then `id`): at most `limit` records
   → keep; the new record is not among the first `limit` → delete it and answer as if the limit was
   reached; otherwise others are still being removed → wait 50 ms and look again, at most 4 looks,
   then delete it. Only the record just created is ever deleted. The helper is `fitsWithinLimit` in
   `lib/api/`, and profiles use it too. Checked over every order of up to 3 simultaneous saves, and
   with 759 rounds of 2 to 8 simultaneous saves on a real MongoDB: never more than the limit, and
   every answer matched the stored data.
8. **Client helpers** in `constants/api.ts`: `getCalculationsApiUrl(id)`,
   `getCalculationsQueryKey(id)`; types `CalculationsApiUrl`, `CalculationsCollection`, derived from
   the `calculators` list. The constants of the 28 calculators stay; the arrays `API_URLS` and
   `QUERY_KEYS` are gone.
   `SavedCalculation<TFormData>` in `types/calculations.ts` is the type of a saved calculation in
   the shared collection. It is in `CalculationType`, so new calculators aren't added there.
9. **Old data stays readable.** Empty optional values are absent from the data, so opening sets
   every top-level key of `defaultValues` that is missing to `null` (empty), as Prisma already does
   for the 28 older models, and never to the default value (`withMissingInputs` in
   `lib/savedInputs.ts`). Rows keep missing keys; inputs use `value={field.value ?? ''}`. A record
   that no longer passes the form schema still opens with its field errors, can be renamed and
   deleted, and is downloaded as stored. A schema change must accept everything that was valid
   before; one that can't needs a tested upgrade function, and only then a version field.
10. New schemas: every number, text and list has a maximum, and selects accept only listed values
    (`z.enum`, or a check against the list). Optional fields are `.nullish()` and never transformed
    into a required `null`; code checks them with `== null` or `??`. A required field always has a
    default, also when it is hidden at first (`constants/defaultInputs.ts`, `fillEmptyFields`). Dates
    inside `Json` data are
    strings checked by zod: a `Date` object would be stored as `{}` without an error. Numbers come
    back rounded to 16 digits, so a select with values such as 30.416666666666668 saves a text id.
    Reports are calculated from the parsed values, not from the raw stored ones.

### Forms, reports and actions

11. **Report rows as data.** Type and component come with platform/05 and every new calculator uses
    them from the start; platform/13 converts the 28 existing reports.
    ```ts
    // types/report.ts
    export interface ReportRow {
    	id: string; // stable and never shown; lines up rows when results are compared
    	label: string;
    	value: string; // exactly as shown
    	number?: number; // the value behind it in the shown unit or currency, for spreadsheets
    	startsGroup?: boolean; // a divider above this row
    	fullWidth?: boolean; // the whole line on wide screens
    	hidden?: boolean; // not on the page, but in compare, print and export (platform/13)
    }
    export interface ReportTable {
    	id: string;
    	title: string;
    	columns: { id: string; label: string }[];
    	rows: { id: string; cells: { value: string; number?: number }[] }[];
    }
    ```
    `lib/reportRows/<area>.ts` has one pure, tested function per calculator:
    `get<X>Rows(report, context)`, and `get<X>Tables(report, context)` when there is a table.
    `context` holds the translator, `units` and `currency`. `components/Report/ReportRows.tsx`
    renders rows with the existing `ReportGroup` and `ReportDivider`.
12. **`useCalculator` gains two functions** (platform/08). Both take base units and return whether
    the values are valid.
    ```ts
    openInputs(formData: unknown, options?: { calculation?: TCalculation }): Promise<boolean>; // all inputs, then calculate
    fillInputs(values: Partial<TFormData>): Promise<boolean>; // some inputs on top of the current ones, no calculation
    ```
    The hook derives the calculator id from `apiUrl`, so the 28 `Calculator.tsx` files don't change.
13. **Actions menu** (platform/09). `useCalculator` returns one object `actions` (`calculatorId`,
    `report`, `getInputs`, `openInputs`, `fillInputs`). `FormControlsTop` passes it to
    `components/Form/CalculatorActions.tsx`, which shows the menu and its dialogs. platform/09 adds
    `actions={actions}` to the 28 files once; later features add an item to that component only. The
    menu is hidden when it has no items.
14. **Share links** (platform/09) carry the inputs in base units in the URL **fragment**, which
    browsers don't send to the server. After reading, the fragment is removed from the address bar.
    The format is `#s=` and base64url of `{ v: 1, f: inputs, c?: currency }`. The parser (tested, in
    `lib/shareLink.ts`) accepts at most 16 KB, keeps only fields in `defaultValues`, limits rows,
    drops `rowId`, and accepts only listed values for selects. A link never contains a name, a
    record id or user data, never sets the active calculation, and is not a saved record. Vercel
    Analytics gets a `beforeSend` that drops the fragment and unknown query parameters.
15. **Display currency** (platform/09, used by finance/01). `useDisplayCurrency()` returns the
    currency of the opened link or saved calculation if it has one, else the user's setting. It
    never writes to the user's setting. Finance saves carry an optional `currency` next to
    `formData`, not inside it.
16. **Entitlements** (platform/11). `constants/entitlements.ts` holds the table above,
    `lib/entitlements.ts` reads it. Only the exact plan `'premium'` unlocks anything. Server checks
    are the real ones; at a limit they answer 400 with `code: 'limitReached'`, and the browser opens
    one shared window. Never use `Subscription.endDate`: it is wrong after a renewal.

### Profiles, log and consent

17. They follow the `Calculation` pattern: one collection each, `Json` data, a zod schema per type,
    `userId` and `type` in every query, cascade delete.
    - `Profile { userId, type 'aircraft' | 'body', name, data Json, … }`: platform/12 builds the
      model, API, page and "Fill from …" action with the aircraft as first type; fitness/10 adds the
      body profile.
    - `LogEntry { userId, type 'lift' | 'run', date 'YYYY-MM-DD', data Json, … }`: fitness/07. Lists
      are paged.
    - `Consent { userId, kind 'body' | 'training', textVersion, locale, grantedAt, withdrawnAt? }`:
      platform/07.
18. `kind: 'body'` covers saved heart rate zones, calories burned, energy needs and the body
    profile; `'training'` covers the training log. Consent is asked once per kind, before the first
    save, in its own dialog with nothing pre-selected. Without it the server answers 403 with
    `code: 'consentRequired'`. Withdrawing deletes the data it covers, after a warning and an offer
    to download it. Older saves stay; the question comes at the next save. The server side is
    `lib/consent.ts`, the window `components/Modals/ConsentModal.tsx`, opened with `useConsentModal`
    (`kind`, `onAccept` repeats the save, `onDecline`). `consentKinds` in `constants/consent.ts` has
    only `body` until fitness/07 adds `training` with its texts. Data outside the calculators
    (profiles, log) is added to `withdrawConsent`, and to `getAccount` and `getAccountData` in
    `lib/account.ts`.
19. **Account deletion** (platform/07): refused while `plan` is `'premium'` or `customerId` is set,
    with a link to the billing portal. Otherwise
    `$transaction([subscription.deleteMany, user.delete])`, because `Subscription` has no cascade.
    The `jwt` callback must throw when the user no longer exists, otherwise a deleted user stays
    signed in for up to 30 days.

### Files, navigation and pages

20. **Files per area** (platform/06):
    `schemas/{shared,finance,aviation,fitness,everyday,preferences}.ts` and
    `lib/calculatorFns/{finance,aviation,fitness,everyday}.ts` with tests next to them. No formula
    is shared between areas today, so there is no shared formula file. `schemas/index.ts` and
    `lib/calculatorFns/index.ts` re-export everything for tests and the server. Code that runs in
    the browser imports its area's file, never the index, which would load every area; a lint rule
    checks it. New code goes in the area's file.
21. **Navigation** must not get more crowded and must work at 320 px. The "Calculators" link becomes
    a menu with the areas; personal pages live in the account menu; one list of destinations
    (`constants/navigation.ts`) feeds all menus.
22. **Pages** live under `app/[locale]/`, calculators in
    `app/[locale]/(calculators)/(<area>)/<x>-calculator/`. `Link`, `useRouter`, `usePathname` and
    `redirect` come from `@/i18n/navigation`. New pages: `/finance`, `/aviation`, `/fitness`,
    `/everyday`, `/practice-problems`, `/my-calculations`, `/profiles`, `/training-log`, `/account`,
    `/privacy`. Every page builds its metadata with `createPageMetadata` (i18n/10). A page for
    everyone goes into `indexedPaths` in `lib/pageMetadata.ts`, which also fills the sitemap; every
    other page gets `noindex`. API routes have no language; the page sends its own in the header
    `X-Locale`. A change of the language starts the page again, so anything unsaved in it is gone.
23. **Database changes:** adding a model needs `npx prisma generate`. MongoDB creates a collection
    on first insert, so features work without `prisma db push`; only `@@index` and `@@unique` lines
    need it, and that is a manual step for the owner. Agents never run it.
24. **No new runtime dependency** unless the plan names it under "Needs the owner's approval".
25. **Dates** are calendar dates stored as `YYYY-MM-DD` strings, entered with the browser's own date
    input, and never pass through a time zone.
26. **Texts** go in every language in `locales` (three today, six after i18n/16). Plans say "in
    every language". After i18n/12, `docs/translating.md` describes how.
27. **New units** (height, runway length) follow step 2 of "Adding an aviation calculator" in
    `AGENTS.md`. Only one open branch at a time may add a unit: `lib/units.ts`, the Prisma type and
    the preferences schema change together.
28. **Direction-neutral layout** since i18n/15: `ms-`, `pe-`, `start-`, `text-start` instead of left
    and right (a test checks it); values in `ReportValue`, formulas in `Formula`; charts, number
    fields and drawings of real things stay left to right. Look at new pages with `?dir=rtl` too
    ("Formatting" in `AGENTS.md`).

### A new calculator after platform/06

`schemas/<area>.ts` and test · `types/calculations.ts` (`I<X>FormData`, `<X>ReportProps`,
`<X>Calculation = SavedCalculation<I<X>FormData>`) · `lib/calculatorFns/<area>.ts` and test ·
`constants/calculators.ts` · option values in `constants/data.ts` · one entry in
`lib/calculations/registry.ts` ·
`lib/reportRows/<area>.ts` and test · `page.tsx`, `Calculator.tsx`, `Report.tsx`, `Info.tsx` ·
messages in every language (`calculators`, `<area>`, `info<Area>`, `validation`) · `README.md` and
the area's epic. No Prisma model, route file or API constant. Example: `percentage-calculator`. What
a new area needs is in "Conventions" in `AGENTS.md`.

## Plans and status

Update this list in the pull request of each plan.

- [x] **[01 Next.js security patch](01-next-security-patch.md)** (S)
- [x] **[02 Next.js 16 and React 19](02-next-16-upgrade.md)** (L)
- [x] **[03 Privacy page](03-privacy-page.md)** (S)
- [x] **[04 One save API for every calculator](04-generic-save-api.md)** (L)
- [x] **[05 Shared collection and report rows](05-shared-calculations.md)** (M)
- [x] **[06 One file per area, and less to load](06-split-by-area.md)** (M)
- [x] **[07 Account page and consent](07-account-and-consent.md)** (L)
- [ ] **[08 My calculations](08-my-calculations.md)** (L)
- [ ] **[09 Share links and the actions menu](09-share-links.md)** (M)
- [ ] **[10 Area pages and navigation](10-area-pages.md)** (M)
- [ ] **[11 What free and premium include](11-entitlements.md)** (M)
- [ ] **[12 Profiles, starting with aircraft](12-profiles.md)** (L)
- [ ] **[13 Reports as rows](13-report-rows.md)** (L, one PR per area)
- [ ] **[14 Compare results](14-compare.md)** (L)
- [ ] **[15 Print and spreadsheet](15-print-and-export.md)** (M)
- [ ] **[16 Usage report](16-usage-report.md)** (S)
