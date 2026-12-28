import { loadMessages } from '@/i18n/messages';
import { LOCALE_COOKIE, parseLocale } from '@/lib/locale';
import { createTranslator } from 'next-intl';
import { cookies } from 'next/headers';

// The only place the server reads the locale cookie; it is never trusted as is.
export const getRequestLocale = async () => {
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
