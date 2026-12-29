import { loadMessages } from '@/i18n/messages';
import { parseLocale } from '@/lib/locale';
import { getRequestConfig } from 'next-intl/server';

// The language of a page comes only from its address, never from the cookie.
export default getRequestConfig(async ({ requestLocale }) => {
	const locale = parseLocale(await requestLocale);

	return {
		locale,
		messages: await loadMessages(locale),
	};
});
