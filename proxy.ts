import { routing } from '@/i18n/routing';
import { getChosenPath, LOCALE_COOKIE, parseLocale } from '@/lib/locale';
import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';

const handleLocale = createMiddleware(routing);

// An address with a language always wins. One without opens in the language the visitor chose.
export default function proxy(request: NextRequest) {
	const chosen = parseLocale(request.cookies.get(LOCALE_COOKIE)?.value);
	const chosenPath = getChosenPath(request.nextUrl.pathname, chosen);

	if (chosenPath) {
		const url = request.nextUrl.clone();
		url.pathname = chosenPath;

		return NextResponse.redirect(url);
	}

	return handleLocale(request);
}

// Only pages: API addresses and files have no language, nor does app/opengraph-image.tsx, whose
// address has no dot.
export const config = { matcher: ['/((?!api|_next|_vercel|opengraph-image|.*\\..*).*)'] };
