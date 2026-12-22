import { loadMessages } from '@/i18n/messages';
import { LOCALE_COOKIE, parseLocale } from '@/lib/locale';
import { getRequestConfig } from 'next-intl/server';
import { cookies } from 'next/headers';

// Without i18n routing: the locale comes only from the cookie, never from the URL.
export default getRequestConfig(async () => {
	const locale = parseLocale(cookies().get(LOCALE_COOKIE)?.value);

	return {
		locale,
		messages: await loadMessages(locale),
	};
});
