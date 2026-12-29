import { loadMessages } from '@/i18n/messages';
import { isLocale, LOCALE_COOKIE, LOCALE_HEADER, parseLocale } from '@/lib/locale';
import { createTranslator } from 'next-intl';
import { cookies, headers } from 'next/headers';

// For route handlers: the language of the page that asks, otherwise the visitor's choice. Neither
// is trusted as is. Pages have their language in the address (i18n/request.ts).
export const getRequestLocale = async () => {
	const pageLocale = (await headers()).get(LOCALE_HEADER);

	if (isLocale(pageLocale)) return pageLocale;

	const cookieStore = await cookies();

	return parseLocale(cookieStore.get(LOCALE_COOKIE)?.value);
};

// For route handlers, which have no next-intl request context in tests.
export const getValidationTranslator = async () => {
	const locale = await getRequestLocale();

	return createTranslator({
		locale,
		messages: await loadMessages(locale),
		namespace: 'validation',
	});
};
