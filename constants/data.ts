import { FaCode, FaEnvelope, FaGithub, FaLinkedin } from 'react-icons/fa';

export const appName = 'KoronKorko';

// Also on preview deployments, so that a copy never competes with the real site.
export const siteUrl = 'https://www.koronkorko.com';

export const contactEmail = 'devomarkraidie@gmail.com';

// Responsible for the data of the users, named on the privacy page.
export const company = { name: 'Kraidie Consulting Oy', businessId: '3388646-9' } as const;

// The day the content of the privacy page (infoPrivacy) last changed.
export const privacyUpdatedAt = '2026-12-29';

export const XsScreen = 480;
export const SmScreen = 640;
export const MdScreen = 768;
export const LgScreen = 1024;
export const XlScreen = 1280;
export const XxlScreen = 1536;

export const FREE_PLAN_CALCULATION_LIMIT = 3;

export const themes = ['light', 'dark', 'system'] as const;

export type Theme = (typeof themes)[number];

export const locales = ['en', 'fi', 'sv', 'es', 'zh'] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'en';

// Shown in their own language, not translated.
export const localeNames: Record<Locale, string> = {
	en: 'English',
	fi: 'Suomi',
	sv: 'Svenska',
	es: 'Español',
	zh: '简体中文',
};

// For browsers and search engines: `<html lang>`, `hreflang` and `:lang()` in globals.css. Addresses
// have the locale. `zh` alone doesn't say which shapes the characters should have.
export const htmlLang: Record<Locale, string> = {
	en: 'en',
	fi: 'fi',
	sv: 'sv',
	es: 'es',
	zh: 'zh-Hans',
};

export type Direction = 'ltr' | 'rtl';

// For `<html dir>` and Radix (components/providers/DirectionProvider.tsx).
export const localeDirections: Record<Locale, Direction> = {
	en: 'ltr',
	fi: 'ltr',
	sv: 'ltr',
	es: 'ltr',
	zh: 'ltr',
};

export const featuredApps = [
	{
		id: 'moneyMapper',
		name: 'Money Mapper',
		url: 'https://moneymapper.vercel.app/',
	},
	{
		id: 'coinCaps',
		name: 'CoinCaps',
		url: 'https://coincaps.netlify.app/',
	},
	{
		id: 'koronKorkoMern',
		name: 'KoronKorko (MERN)',
		url: 'https://github.com/0mppula/KoronKorko',
	},
	{
		id: 'wsbTickers',
		name: 'WSB-Tickers',
		url: 'https://wsb-tickers.netlify.app/',
	},
] as const;

export const footerLinks = [
	{
		id: 'technologies',
		links: [
			{ url: 'https://nextjs.org/', text: 'Next.js' },
			{ url: 'https://reactjs.org/', text: 'React.js' },
			{ url: 'https://www.typescriptlang.org/', text: 'TypeScript' },
			{ url: 'https://www.mongodb.com/', text: 'MongoDB' },
			{ url: 'https://www.prisma.io/', text: 'Prisma' },
			{ url: 'https://tanstack.com/query/latest', text: 'TanStack Query' },
			{ url: 'https://next-auth.js.org/', text: 'NextAuth' },

			{
				url: 'https://github.com/pacocoursey/next-themes',
				text: 'next-themes',
			},
			{
				url: 'https://axios-http.com/',
				text: 'Axios',
			},
		],
	},
	{
		id: 'resources',
		links: [
			{
				url: 'https://tailwindcss.com/',
				text: 'Tailwind CSS',
			},
			{
				url: 'https://ui.shadcn.com/',
				text: 'shadcn/ui',
			},
			{ url: 'https://react-hook-form.com/', text: 'React Hook Form' },
			{ url: 'https://zustand-demo.pmnd.rs/', text: 'Zustand' },
			{ url: 'https://zod.dev/', text: 'Zod' },
			{ url: 'https://recharts.org/', text: 'Recharts' },
			{
				url: 'https://sonner.emilkowal.ski/',
				text: 'Sonner',
			},
			{
				url: 'https://lucide.dev/',
				text: 'Lucide',
			},
			{
				url: 'https://react-icons.github.io/react-icons/',
				text: 'React Icons',
			},

			{ url: 'https://github.com/LuisEnMarroquin/json-as-xlsx', text: 'json-as-xlsx' },
		],
	},
	{
		id: 'developer',
		links: [
			{ url: 'https://www.omarkraidie.com/', id: 'portfolio' },
			{ url: 'https://github.com/0mppula', id: 'github' },
			{ url: 'https://moneymapper.vercel.app/', id: 'moneyMapper' },
			{ url: 'https://coincaps.netlify.app/', id: 'coinCaps' },
			{ url: 'https://koronkorko.herokuapp.com/', id: 'koronKorkoMern' },
			{
				url: 'https://www.goodreads.com/review/list/135003326-0mppu?ref=nav_mybooks&shelf=programming',
				id: 'technologyBooks',
			},
		],
	},
	{
		id: 'other',
		links: [
			{
				url: 'https://en.wikipedia.org/wiki/Compound_interest',
				id: 'compoundInterestWikipedia',
			},
			{ url: 'https://www.investopedia.com/', text: 'Investopedia' },
		],
	},
] as const;

export const footerSocialMedia = [
	{
		id: 'github',
		url: 'https://github.com/0mppula',
		Icon: FaGithub,
	},
	{
		id: 'linkedin',
		url: 'https://www.linkedin.com/in/omarkraidie/',
		Icon: FaLinkedin,
	},
	{
		id: 'email',
		url: `mailto:${contactEmail}`,
		Icon: FaEnvelope,
	},
	{
		id: 'sourceCode',
		url: 'https://github.com/0mppula/koronkorko-remastered',
		Icon: FaCode,
	},
] as const;

// Names are in messages/<locale>/common.json (common.currencies).
export const currencies = [
	{ value: 'usd', symbol: '$', locale: 'en-US' },
	{ value: 'eur', symbol: '€', locale: 'fi-FI' },
	{ value: 'gbp', symbol: '£', locale: 'en-US' },
	{ value: 'jpy', symbol: '¥', locale: 'en-US' },
	{ value: 'inr', symbol: '₹', locale: 'en-US' },
] as const;

// Labels of the finance option lists are in messages/<locale>/finance.json (options), by id.
export const durationMultipliers = [
	// The value represents the amount of months in given option
	{ id: 'years', value: 12 },
	{ id: 'quarters', value: 3 },
	{ id: 'months', value: 1 },
] as const;

export const contributionFrequencies = [
	// The value represents the contribution frequency per year in given option
	{ id: 'annually', value: 1 },
	{ id: 'semiAnnually', value: 2 },
	{ id: 'quarterly', value: 4 },
	{ id: 'monthly', value: 12 },
] as const;

export const depositFrequencies = [
	{ id: 'weekly', value: 7 },
	{ id: 'monthly', value: 30.416666666666666666666666666667 },
	{ id: 'quarterly', value: 91.25 },
	{ id: 'yearly', value: 365 },
] as const;

export const compoundFrequencies = [
	// The value represents the compound frequency per year in given option
	{ id: 'annually', value: 1 },
	{ id: 'monthly', value: 12 },
] as const;

// lb/US gal × kg/lb ÷ L/US gal. FAA-H-8083-1B: AVGAS 6 lb/US gal; Jet A 6.68 at 59 °F (Fig. 3-4).
export const fuelTypes = [
	{ value: 'avgas', label: 'AVGAS', densityKgPerL: (6.0 * 0.45359237) / 3.785411784 },
	{ value: 'jetA', label: 'Jet A', densityKgPerL: (6.68 * 0.45359237) / 3.785411784 },
] as const;

// Labels of the aviation option lists are in messages/<locale>/aviation.json (options), by value.
export const timeSpeedDistanceSolveForOptions = [
	{ value: 'distance' },
	{ value: 'groundspeed' },
	{ value: 'time' },
] as const;

export const variationDirections = [{ value: 'east' }, { value: 'west' }] as const;

export const windTypes = [{ value: 'headwind' }, { value: 'tailwind' }] as const;

export const descentSolveForOptions = [
	{ value: 'topOfDescent' },
	{ value: 'verticalSpeed' },
] as const;

export const descentInputOptions = [{ value: 'verticalSpeed' }, { value: 'angle' }] as const;

export const stationTypes = [{ value: 'weight' }, { value: 'fuel' }] as const;

// Labels of the fitness option lists are in messages/<locale>/fitness.json (options), by value.
export const runningPaceSolveForOptions = [
	{ value: 'pace' },
	{ value: 'time' },
	{ value: 'distance' },
] as const;

// Labels of the everyday option lists are in messages/<locale>/everyday.json (options), by value.
// Each question asks for two numbers, in this order. A label is a key of everyday.percentage and of
// validation.percentage.fields: the same number has another name in another question.
export const percentageKinds = [
	{
		value: 'percentOf',
		fields: [
			{ name: 'percentage', label: 'percentage' },
			{ name: 'total', label: 'total' },
		],
	},
	{
		value: 'percentageShare',
		fields: [
			{ name: 'part', label: 'part' },
			{ name: 'total', label: 'total' },
		],
	},
	{
		value: 'percentageChange',
		fields: [
			{ name: 'from', label: 'from' },
			{ name: 'to', label: 'to' },
		],
	},
	{
		value: 'applyChange',
		fields: [
			{ name: 'from', label: 'numberBefore' },
			{ name: 'percentage', label: 'change' },
		],
	},
	{
		value: 'beforeChange',
		fields: [
			{ name: 'to', label: 'numberAfter' },
			{ name: 'percentage', label: 'change' },
		],
	},
] as const;

// 2024 Adult Compendium (pacompendium.com: walking, running, bicycling, water-activities,
// conditioning-exercise), measured values only. The km/h in the labels = mph × 1.609344, rounded
// to 1 decimal.
export const fitnessActivities = [
	{ value: 'walkingModerate', met: 3.8, compendiumCode: '17190' },
	{ value: 'walkingBrisk', met: 4.8, compendiumCode: '17200' },
	{ value: 'hiking', met: 5.3, compendiumCode: '17082' },
	{ value: 'runningSlow', met: 8.5, compendiumCode: '12030' },
	{ value: 'runningModerate', met: 9.3, compendiumCode: '12050' },
	{ value: 'runningFast', met: 11.8, compendiumCode: '12080' },
	{ value: 'cyclingLeisure', met: 4.0, compendiumCode: '01010' },
	{ value: 'cyclingModerate', met: 8.0, compendiumCode: '01030' },
	{ value: 'swimmingSlow', met: 5.8, compendiumCode: '18240' },
	{ value: 'swimmingFast', met: 9.8, compendiumCode: '18230' },
	{ value: 'weightTraining', met: 3.5, compendiumCode: '02054' },
	{ value: 'weightTrainingVigorous', met: 6.0, compendiumCode: '02050' },
	{ value: 'ellipticalModerate', met: 5.0, compendiumCode: '02048' },
	{ value: 'rowingMachineModerate', met: 5.0, compendiumCode: '02071' },
	{ value: 'yoga', met: 2.3, compendiumCode: '02175' },
] as const;

export const plans = [
	{
		period: 'weekly',
		price: 5,
		features: ['unlimitedCalculations', 'prioritySupport', 'cancelAnytime'],
		paymentLink: process.env.NEXT_PUBLIC_STRIPE_WEEKLY_PREMIUM_LINK,
	},
	{
		period: 'monthly',
		price: 10,
		features: ['unlimitedCalculations', 'prioritySupport', 'save50', 'cancelAnytime'],
		paymentLink: process.env.NEXT_PUBLIC_STRIPE_MONTHLY_PREMIUM_LINK,
	},
	{
		period: 'yearly',
		price: 90,
		features: ['unlimitedCalculations', 'prioritySupport', 'save65', 'cancelAnytime'],
		paymentLink: process.env.NEXT_PUBLIC_STRIPE_YEARLY_PREMIUM_LINK,
	},
] as const;
