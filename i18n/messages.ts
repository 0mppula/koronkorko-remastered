import type { Locale } from '@/constants/data';
import type enAccount from '@/messages/en/account.json';
import type enAviation from '@/messages/en/aviation.json';
import type enCalculators from '@/messages/en/calculators.json';
import type enCommon from '@/messages/en/common.json';
import type enEveryday from '@/messages/en/everyday.json';
import type enFinance from '@/messages/en/finance.json';
import type enFitness from '@/messages/en/fitness.json';
import type enFooter from '@/messages/en/footer.json';
import type enInfoAviation from '@/messages/en/infoAviation.json';
import type enInfoEveryday from '@/messages/en/infoEveryday.json';
import type enInfoFinance from '@/messages/en/infoFinance.json';
import type enInfoFitness from '@/messages/en/infoFitness.json';
import type enInfoPrivacy from '@/messages/en/infoPrivacy.json';
import type enLanding from '@/messages/en/landing.json';
import type enNav from '@/messages/en/nav.json';
import type enPreferences from '@/messages/en/preferences.json';
import type enPremium from '@/messages/en/premium.json';
import type enUnits from '@/messages/en/units.json';
import type enValidation from '@/messages/en/validation.json';

export type Messages = {
	account: typeof enAccount;
	aviation: typeof enAviation;
	calculators: typeof enCalculators;
	common: typeof enCommon;
	everyday: typeof enEveryday;
	finance: typeof enFinance;
	fitness: typeof enFitness;
	footer: typeof enFooter;
	infoAviation: typeof enInfoAviation;
	infoEveryday: typeof enInfoEveryday;
	infoFinance: typeof enInfoFinance;
	infoFitness: typeof enInfoFitness;
	infoPrivacy: typeof enInfoPrivacy;
	landing: typeof enLanding;
	nav: typeof enNav;
	preferences: typeof enPreferences;
	premium: typeof enPremium;
	units: typeof enUnits;
	validation: typeof enValidation;
};

export const loadMessages = async (locale: Locale): Promise<Messages> => ({
	account: (await import(`../messages/${locale}/account.json`)).default,
	aviation: (await import(`../messages/${locale}/aviation.json`)).default,
	calculators: (await import(`../messages/${locale}/calculators.json`)).default,
	common: (await import(`../messages/${locale}/common.json`)).default,
	everyday: (await import(`../messages/${locale}/everyday.json`)).default,
	finance: (await import(`../messages/${locale}/finance.json`)).default,
	fitness: (await import(`../messages/${locale}/fitness.json`)).default,
	footer: (await import(`../messages/${locale}/footer.json`)).default,
	infoAviation: (await import(`../messages/${locale}/infoAviation.json`)).default,
	infoEveryday: (await import(`../messages/${locale}/infoEveryday.json`)).default,
	infoFinance: (await import(`../messages/${locale}/infoFinance.json`)).default,
	infoFitness: (await import(`../messages/${locale}/infoFitness.json`)).default,
	infoPrivacy: (await import(`../messages/${locale}/infoPrivacy.json`)).default,
	landing: (await import(`../messages/${locale}/landing.json`)).default,
	nav: (await import(`../messages/${locale}/nav.json`)).default,
	preferences: (await import(`../messages/${locale}/preferences.json`)).default,
	premium: (await import(`../messages/${locale}/premium.json`)).default,
	units: (await import(`../messages/${locale}/units.json`)).default,
	validation: (await import(`../messages/${locale}/validation.json`)).default,
});

type ServerOnlyNamespace = Extract<keyof Messages, `info${string}`>;

// Info pages render on the server, so their long texts stay out of the client provider.
export const getClientMessages = (messages: Messages) =>
	Object.fromEntries(
		Object.entries(messages).filter(([namespace]) => !namespace.startsWith('info'))
	) as Omit<Messages, ServerOnlyNamespace>;
