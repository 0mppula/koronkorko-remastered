# 11 Language in the address

- Branch: `feature/language-urls` (from an up-to-date `epic/super-app`, PR into it) · Size: L
- Depends on: 10 · Can run alongside: nothing. Merge or close every other branch that touches `app/`
  first.
- Status: done. The steps for the owner below are open

Points 22 and 26 of the [shared design](../platform/00-epic.md). It replaces Decided 1 and 3 of the
[language epic](00-epic.md).

## Goal

`/fi/crosswind-calculator` is the Finnish page for everybody. It can be found, linked and shared.
Every address that exists today still works.

## Decisions

- **English has no prefix.** `/fi` and `/sv` do. `/en/…` leads to the address without it, and for a
  visitor who chose another language straight to that one: one redirect, not two.
- **An address with a language always wins.** Opening a Swedish link shows Swedish and doesn't
  change the visitor's choice.
- **An address without one opens in the chosen language.** A visitor who chose Finnish and opens
  `/markup-calculator` is sent to `/fi/markup-calculator`. So old bookmarks behave as today.
- **Only the language setting writes the cookie.** next-intl would write it on every visit, which
  would let one Swedish link overwrite a Finnish choice. So its own cookie and its language
  detection are switched off, and `proxy.ts` reads the cookie.
- **The browser's language isn't used.** Google's crawler doesn't send it, and an unasked redirect
  annoys people.
- **API addresses have no language.** The page tells the API its language in a header.
- **Changing the language clears a form that isn't saved.** The page gets a new address, so it
  starts again. Before the change, the Preferences window doesn't warn; this is accepted.

## Scope

Moving the pages, routing, links, metadata per language, sitemap, API messages.

## Out of scope

- Translated addresses (`/fi/sivutuulilaskuri`). They would need a second name per page and
  language.
- New languages.

## Design

This was tried on Next 16.5.3 with next-intl 4.17.4 in a real browser; the results are in "Test
cases".

**Pages.** `app/[locale]/` holds `layout.tsx`, `page.tsx`, `CalculatorSearch.tsx`, `(calculators)/`,
`account/`, `auth/`, `privacy/`, `thank-you/`. These stay in `app/`: `api/`, `actions/`, `globals.css`, the icons,
`manifest.ts`, `sitemap.ts`, `robots.ts`, `opengraph-image.tsx`. Move with `git mv` in a commit of
its own.

**Routing** in `i18n/routing.ts`:

```ts
export const routing = defineRouting({
	locales,
	defaultLocale,
	localePrefix: 'as-needed',
	localeCookie: false, // proxy.ts reads the cookie and only useLanguage writes it
	localeDetection: false,
	alternateLinks: false, // lib/pageMetadata.ts lists the other languages
});
```

`i18n/navigation.ts` exports `Link`, `redirect`, `usePathname`, `useRouter` and `getPathname` from
`createNavigation(routing)`.

**`proxy.ts`:**

```ts
const handleLocale = createMiddleware(routing);

export default function proxy(request: NextRequest) {
	const chosen = parseLocale(request.cookies.get(LOCALE_COOKIE)?.value);
	const chosenPath = getChosenPath(request.nextUrl.pathname, chosen); // lib/locale.ts, tested

	if (chosenPath) {
		const url = request.nextUrl.clone();
		url.pathname = chosenPath;
		return NextResponse.redirect(url); // 307
	}

	return handleLocale(request);
}

export const config = { matcher: ['/((?!api|_next|_vercel|opengraph-image|.*\\..*).*)'] };
```

`opengraph-image` (from 10) is a file without a dot in its address. Without its name in the matcher
it would get a language and answer 404.

**`i18n/request.ts`** uses `parseLocale(await requestLocale)`, no longer the cookie.
`app/[locale]/layout.tsx` calls `notFound()` for a language that isn't in `locales`, and
`setRequestLocale` for addresses that the proxy skips (`/fi/missing.txt`).

**404 pages.** With the layout inside `[locale]`, an unknown address shows Next's bare English page.
Add `app/[locale]/[...rest]/page.tsx`, which calls `notFound()`, and `app/[locale]/not-found.tsx`
with a title, a sentence and a link to the calculators. The first page builds the metadata of both
with `createPageMetadata`, so it has a title and `noindex`. An unknown address with a dot and no
language (`/missing.txt`) still gets Next's bare page. Next sends every page that calls `notFound()`
as an empty shell with status 404 and fills it in the browser.

**Links.** Replace `next/link` everywhere, and `useRouter`, `usePathname`, `redirect` from
`next/navigation`, with `@/i18n/navigation`. `useSearchParams` and `notFound` stay. `redirect` needs
`{ href, locale }`. External links (billing portal, Stripe) use a plain `<a>`. A lint rule
(`no-restricted-imports`) keeps `next/link` and those three of `next/navigation` out. `components/Nav/HomeLink.tsx` compares
`usePathname()` from `@/i18n/navigation` with `/`, so that it also scrolls up on `/fi` and `/sv`.

**Language setting.** `useLanguage().setLocale` writes the cookie and calls
`router.replace(pathname + search + hash, { locale })`. On the way to English the hash is lost,
because next-intl goes through `/en/…`; no page uses one after it is loaded.

**Signed-in users.** `UserPreferencesProvider` changes the language today whenever the stored one
differs. With addresses that would fight against every shared link. New rule: only when the browser
has no `NEXT_LOCALE` cookie and the stored language differs, call `setLocale` once, which also
writes the cookie. Otherwise leave the page alone. When preferences are filled in for the first
time, the language in the cookie counts before the one of the page.

**Preferences window.** It shows the page's language. Saving with the page's language unchanged
still writes the cookie, so that a visitor who came by a Swedish link can keep Swedish by pressing
"Save". For signed-in users it saves first, puts the answer into the cache, and changes the language
only after that: the new page reads the stored preferences again and would show the old currency for
a moment. If saving fails, the language stays and the message is readable.

**API messages.** `components/providers/` sets `axios.defaults.headers.common['X-Locale'] = locale`
before the first request (during render of a client component, not in an effect).
`getRequestLocale`, which `getValidationTranslator` uses, reads the header `X-Locale` if it is one of
the languages, then the cookie. The language stored with a consent is therefore that of the page.
Without this, a Swedish page would show Finnish errors to a visitor who chose Finnish.

**Sign-in and payment.** `signIn` returns to the current address, language included, and signing out
after deleting the account leads to the front page in the same language.
`/auth/callback` and `/thank-you` may be written into settings at Stripe: they work without a
prefix, because the proxy redirects and keeps the parameters. Don't change those settings.

**Search engines.** `createPageMetadata` gets `locale` and adds `alternates.languages` with full
addresses for every language and `x-default` (English). Each page's canonical address is its own
language's. The sitemap lists every page in every language with the same alternates. next-intl also
sends them in a `Link` header; switch that off with `alternateLinks: false`, so that only one place
says it. Pages with `noindex` name the shared picture too: Next resolves `app/opengraph-image.tsx`
above the layout, where it doesn't know `metadataBase`.

## Files to create or change

1. Commit 1: move the files, fix relative imports.
2. Commit 2: `i18n/routing.ts`, `navigation.ts`, `request.ts`, `server.ts`, `proxy.ts`,
   `lib/locale.ts` (`getLocalizedPath`, `getChosenPath`, tested), layout, 404 pages, `proxy.test.ts`.
   `vitest.config.mts` bundles `next-intl`, which Node.js can't load by itself with its routing.
3. Commit 3: links, `useLanguage`, `UserPreferencesProvider`, axios header, lint rule.
4. Commit 4: `lib/pageMetadata.ts`, `app/sitemap.ts`, with tests.
5. `AGENTS.md` (Locale, Server and client, Structure), `docs/adding-a-calculator.md`,
   `docs/plans/_template.md`, this epic.

## Texts

In `common`: `notFoundTitle` "Page not found", `notFoundMessage` "This page doesn't exist or has
moved."

## Test cases

| Request                                        | Cookie | Answer                               |
| ---------------------------------------------- | ------ | ------------------------------------ |
| `/`                                            | none   | 200, English                         |
| `/` with `Accept-Language: fi`                 | none   | 200, English                         |
| `/fi/markup-calculator`                        | `sv`   | 200, Finnish, no `Set-Cookie`        |
| `/markup-calculator?q=1`                       | `fi`   | 307 to `/fi/markup-calculator?q=1`   |
| `/en/markup-calculator`                        | none   | 307 to `/markup-calculator`          |
| `/en/markup-calculator`                        | `fi`   | 307 to `/fi/markup-calculator`       |
| `/`                                            | `xx`   | 200, English                         |
| `/thank-you`                                   | `fi`   | 307 to `/fi/thank-you`               |
| `/FI`                                          | none   | 307 to `/fi`                         |
| `/de`, `/fi/does-not-exist`, `/does-not-exist` | none   | 404 in the page's language           |
| `/api/markup-calculations`                     | `fi`   | not redirected (401 when signed out) |
| `/icon.png`, `/sitemap.xml`                    | `fi`   | 200, not redirected                  |
| `/opengraph-image`                             | any    | 200, not redirected                  |

- The pure parts and the proxy are unit tests; the table is also a checklist with `curl -i` against
  `npm run build && npm start`.
- Route test: header `sv` with cookie `fi` answers in Swedish; header `xx` with cookie `fi` in
  Finnish.
- Sitemap: every page × every language (31 × 3), each with the same set of alternates.

## Acceptance criteria

- The table above.
- In the browser: change to Finnish on `/crosswind-calculator?x=1` → `/fi/crosswind-calculator?x=1`
  without a reload, the cookie is `fi`; `/` then opens `/fi`; a link to `/sv` shows Swedish and the
  cookie stays `fi`.
- `curl /fi | grep 'href="/'` shows no link without `/fi`, apart from files.
- On a scrolled `/fi`, the logo scrolls up.
- Signing in with GitHub and Google from `/fi/…` comes back to the same page (by the owner on
  `localhost:3000`).
- No page redirects more than once. (Except `/thank-you` for someone who chose a language and has no
  premium plan: first the language, then the front page, as before.)

## Manual steps for the owner

- On `localhost:3000`, sign in and out in Finnish, and open one old bookmark. (On a preview, GitHub
  doesn't let anyone sign in: it knows only the real address.)
- After the release: submit the sitemap again in Search Console, and look after two weeks whether
  Finnish pages are listed.

## How to roll back

Before `/fi` addresses are listed or shared: revert the merge commit. Later, reverting would break
those links. Then revert and add redirects from `/fi/*` and `/sv/*` to the address without the
prefix in `next.config.mjs`. No data changes, so nothing else has to be undone.

## Sources, opened on 2026-12-28

Google Search Central: "Locale-adaptive pages" (pages that change by cookie may not be indexed in
every language) and "Localized versions of your pages" (full addresses, every version lists all
versions, `x-default`).

## Open questions

None.
