# 10 Search basics

- Branch: `feature/search-basics` (from an up-to-date `epic/super-app`, PR into it) · Size: M
- Depends on: [platform/02](../platform/02-next-16-upgrade.md) · Can run alongside: nothing that
  changes a `page.tsx`
- Status: not started

First plan of the second wave of the [language epic](00-epic.md). It works on today's addresses, by
the [shared design](../platform/00-epic.md). 11 adds the languages.

## Goal

Search engines find every page, know its one right address, and shared links show a title, a text
and a picture.

## Decisions

- **One function writes the metadata of every page.** Today each `page.tsx` builds its own title.
- **Pages for one person get `noindex`**: the sign-in step, the thank-you page, and later the
  account pages. They are not blocked in `robots.txt`: a page must stay readable for `noindex` to be
  seen.
- **The address in the metadata is always `https://www.koronkorko.com`**, also on preview
  deployments, so that a copy never competes with the real site.
- **One picture for all pages, with the logo and the name only.** It has no words to translate.
- **No structured data for calculators.** Google shows nothing special for them. The landing page
  gets `WebSite`, which decides the name shown above a result.
- **No `priority`, `changefreq` or `lastmod` in the sitemap.** Google ignores the first two, and the
  app has no true value for the third.

## Scope

Metadata, sitemap, robots, picture.

## Out of scope

- New texts for search engines, FAQ blocks, changes to titles or descriptions, a blog.

## Design

`lib/pageMetadata.ts`, tested:

```ts
export const indexedPaths: readonly string[] = ['/', ...calculators.map((c) => `/${c.url}`)];

// Title and canonical address for listed pages, `noindex` for every other one.
export const createPageMetadata = (page: {
	path: string;
	title: string;
	description?: string;
}): Metadata => …
```

- Listed page: `title` "<title> - KoronKorko", `description`, `alternates.canonical: path`,
  `openGraph` (`type: 'website'`, `siteName`, `title`, `description`, `url`).
- Other page: title, description, `robots: { index: false }`, no canonical.
- `app/layout.tsx`: `metadataBase: new URL(siteUrl)`; `siteUrl` in `constants/data.ts`. The landing
  page gets its own `generateMetadata`; today the layout's title is used by every page without one.
- `/?q=…&category=…` has the canonical `/`, so search results of the landing page are not listed as
  pages.
- `app/sitemap.ts` returns `indexedPaths`; `app/robots.ts` allows everything and names the sitemap.
- `app/opengraph-image.tsx`: 1200 × 630 with `ImageResponse` from `next/og`, background `#1B181F`.

Tried on Next 16.5.3: it builds, and the three files are created at build time.

## Files to create or change

1. `lib/pageMetadata.ts` with test, `constants/data.ts`.
2. `app/layout.tsx`, `app/page.tsx`, the 28 calculator pages, `app/auth/callback/page.tsx`,
   `app/thank-you/page.tsx`.
3. `app/sitemap.ts`, `app/robots.ts`, `app/opengraph-image.tsx`.
4. `docs/adding-a-calculator.md`, `AGENTS.md`: `createPageMetadata` in every `page.tsx`.

## Test cases

- `createPageMetadata({ path: '/crosswind-calculator', … })`: canonical and Open Graph address are
  that path.
- `/thank-you`: `noindex`, no canonical.
- Every calculator's address is in the sitemap once; no other page is.
- Every folder below `app/(calculators)` is in `constants/calculators.ts` (read the folder names
  with `node:fs`).

## Acceptance criteria

- `curl` of a calculator page shows one title, one description, one canonical address and the Open
  Graph tags, all inside `<head>`.
- `/sitemap.xml` has 29 addresses that all answer 200; `/robots.txt` names it.
- Titles and descriptions are the same as before.

## Manual steps for the owner

After the release: add the site in Google Search Console and in Bing Webmaster Tools, and submit
`https://www.koronkorko.com/sitemap.xml`. Search Console is also the only place that shows which
words people search for before they come.

## Sources, opened on 2026-12-28

Google Search Central: "Build and submit a sitemap", "Block Search indexing with noindex", "Site
names in Google Search", "Structured data markup that Google Search supports", "How to specify a
canonical URL".

## Open questions

None.
