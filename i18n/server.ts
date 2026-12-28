import { loadMessages } from '@/i18n/messages';
import { LOCALE_COOKIE, parseLocale } from '@/lib/locale';
import { createTranslator } from 'next-intl';
import { cookies, type UnsafeUnwrappedCookies } from 'next/headers';

// The only place the server reads the locale cookie; it is never trusted as is.
export const getRequestLocale = () =>
	parseLocale(
		/* @next-codemod-error Await this API and update its callers; remove the temporary UnsafeUnwrappedCookies cast after repairing the migration. */
		(cookies() as unknown as UnsafeUnwrappedCookies).get(LOCALE_COOKIE)?.value
	);

// For route handlers, which have no next-intl request context in tests.
export const getValidationTranslator = async () => {
	const locale = getRequestLocale();

	return createTranslator({
		locale,
		messages: await loadMessages(locale),
		namespace: 'validation',
	});
};
