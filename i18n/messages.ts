import type { Locale } from '@/constants/data';
import type enCommon from '@/messages/en/common.json';
import type enFooter from '@/messages/en/footer.json';
import type enNav from '@/messages/en/nav.json';
import type enPreferences from '@/messages/en/preferences.json';
import type enPremium from '@/messages/en/premium.json';
import type enUnits from '@/messages/en/units.json';

export type Messages = {
	common: typeof enCommon;
	footer: typeof enFooter;
	nav: typeof enNav;
	preferences: typeof enPreferences;
	premium: typeof enPremium;
	units: typeof enUnits;
};

export const loadMessages = async (locale: Locale): Promise<Messages> => ({
	common: (await import(`../messages/${locale}/common.json`)).default,
	footer: (await import(`../messages/${locale}/footer.json`)).default,
	nav: (await import(`../messages/${locale}/nav.json`)).default,
	preferences: (await import(`../messages/${locale}/preferences.json`)).default,
	premium: (await import(`../messages/${locale}/premium.json`)).default,
	units: (await import(`../messages/${locale}/units.json`)).default,
});
