import type { Locale } from '@/constants/data';
import type enCommon from '@/messages/en/common.json';
import type enNav from '@/messages/en/nav.json';
import type enPreferences from '@/messages/en/preferences.json';

export type Messages = {
	common: typeof enCommon;
	nav: typeof enNav;
	preferences: typeof enPreferences;
};

export const loadMessages = async (locale: Locale): Promise<Messages> => ({
	common: (await import(`../messages/${locale}/common.json`)).default,
	nav: (await import(`../messages/${locale}/nav.json`)).default,
	preferences: (await import(`../messages/${locale}/preferences.json`)).default,
});
