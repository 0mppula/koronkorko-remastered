import { loadMessages } from '@/i18n/messages';
import { getRequestLocale } from '@/i18n/server';
import { getRequestConfig } from 'next-intl/server';

// Without i18n routing: the locale comes only from the cookie, never from the URL.
export default getRequestConfig(async () => {
	const locale = await getRequestLocale();

	return {
		locale,
		messages: await loadMessages(locale),
	};
});
