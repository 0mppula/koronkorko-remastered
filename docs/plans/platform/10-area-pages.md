# 10 Area pages and navigation

- Branch: `feature/area-pages` (from an up-to-date `epic/super-app`, PR into it) · Size: M
- Depends on: 08, [i18n/11](../i18n/11-language-urls.md) · Can run alongside: 09
- Status: not started

Points 21 and 22 of the [shared design](00-epic.md). Mirrors the sections of `app/page.tsx`.

## Goal

Finance, aviation, fitness and everyday each have a page of their own that can be linked and found
by search engines. The menu leads there and to the user's own pages.

## Decisions

- **The landing page stays the way in**, with search over everything. Area pages are for people who
  care about one area.
- **One list of destinations feeds every menu.** Today links are written by hand in three places,
  and one of them has a different name for the same item ("Pricing" and "Premium").
- **"Calculators" becomes a menu** with "All calculators" and the areas. The bar gets no new items.
- **Personal pages live in the account menu only.**
- **An area page has text of its own.** A page that only repeats the cards brings nobody from a
  search engine.

## Scope

Four pages, the menus, the back link, the sitemap.

## Out of scope

- Dashboards, recent calculations, favourites. A new look.

## Design

**Destinations** in `constants/navigation.ts`:

```ts
export const areaDestinations = calculatorCategories.map(({ value }) => ({
	id: value,
	href: `/${value}`,
}));
export const accountDestinations = [
	{ id: 'myCalculations', href: '/my-calculations' },
	{ id: 'account', href: '/account' },
] as const;
```

Later plans add `/profiles` and `/training-log` here and nowhere else. Labels:
`calculators.categories.<id>` and `nav.<id>`.

**Menus**

- `components/Nav/index.tsx`: "Calculators" opens a `DropdownMenu`: "All calculators", then the
  areas with their icons.
- `components/Nav/UserAccountNav.tsx`: `accountDestinations` on every screen; on phones also the
  areas and "Premium".
- `components/Nav/LoginModal.tsx`, the phone menu for visitors: the areas and "Premium".
- The item is called "Premium" everywhere.
- Next 16 doesn't scroll when a link leads to the page that is already open. `HomeLink` handles that
  for `/`; widen it so that the links to the areas scroll up on their own page too.

**Area page** `app/[locale]/(areas)/[area]/page.tsx`, with `generateStaticParams` from the
categories and 404 for anything else. It must not catch other addresses: set
`dynamicParams = false`.

1. H1 with the area's name, then an introduction of two or three sentences.
2. The calculators in groups (`groups` in `constants/calculators.ts`, below), as the cards of the
   landing page. Move the card into `components/CalculatorCard.tsx` and the icons into
   `constants/categoryIcons.ts`.
3. The area's notice (`CalculatorDisclaimer`).

| Area     | Groups                                                                             |
| -------- | ---------------------------------------------------------------------------------- |
| finance  | Saving and investing · Shares · Business · Other                                   |
| aviation | Flight planning · Wind and heading · Altitude and weather · Performance and weight |
| fitness  | Strength · Heart rate and energy · Running                                         |
| everyday | no groups                                                                          |

A calculator gets an optional `group`. One without a group is listed last, without a heading. A test
checks that every group has a label.

**Back link:** `BackButton` on a calculator leads to its area and shows the area's name.

**Search engines:** title, description, canonical and `hreflang` as in i18n/10 and i18n/11; the four
pages in the sitemap.

## Texts

New namespace `areas`, read only by the server. English introductions:

- finance: "Work out how savings grow, what a loan or a share really costs, and when a business
  breaks even. You enter the numbers and see how the result is calculated."
- aviation: "Practise the calculations of a student pilot: wind, heading, fuel, altitude, weight and
  balance. For training only, not for flight planning."
- fitness: "Estimate your one-rep max, training zones, energy use and running pace, with the
  formulas and their sources."
- everyday: "Percentages, dates and other everyday calculations, with the steps shown."

Also `nav.allCalculators` "All calculators", `common.backTo` "Back to {name}", and the group names.

## Files to create or change

1. `constants/navigation.ts`, `constants/calculators.ts` (`group`), `constants/categoryIcons.ts`,
   with tests.
2. `components/CalculatorCard.tsx`; the landing page uses it.
3. `app/[locale]/(areas)/[area]/page.tsx`; `messages/<locale>/areas.json`, `loadMessages`.
4. The three menus and `BackButton.tsx`.
5. The sitemap (`app/sitemap.ts`, i18n/10).
6. `AGENTS.md` and `docs/adding-a-calculator.md`: `group`, and `constants/navigation.ts` as the only
   place for links.

## Test cases

- Every calculator with a `group` has an English label for it, and the group belongs to the
  calculator's area.
- Every destination has an English label.
- The sitemap contains each area in every language.

## Acceptance criteria

- `/finance`, `/fi/finance` open; `/finanse` gives 404; `/my-calculations` still opens its own page.
- With JavaScript switched off, the area page shows all its calculators.
- The menu works with Tab, arrow keys and Escape, and at 320 px nothing is cut off.
- Landing page: the same cards and search as before.

## Open questions

- Which groups fit best? Default: the table above.
