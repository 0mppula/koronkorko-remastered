import { defaultLocale, type Locale, locales } from '@/constants/data';

export const LOCALE_COOKIE = 'NEXT_LOCALE';

// The page tells the API its language: API addresses have none.
export const LOCALE_HEADER = 'X-Locale';

const LOCALE_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

export const isLocale = (value: unknown): value is Locale =>
	locales.some((locale) => locale === value);

export const parseLocale = (value?: string | null): Locale =>
	isLocale(value) ? value : defaultLocale;

// The language an address starts with. `/FI` counts too: next-intl leads it to `/fi`.
const getLocalePrefix = (pathname: string) => {
	const firstFolder = pathname.split('/')[1].toLowerCase();

	return locales.find((locale) => locale === firstFolder);
};

// The address of a page in a language. English has no prefix.
export const getLocalizedPath = (path: string, locale: Locale) => {
	if (locale === defaultLocale) return path;

	return path === '/' ? `/${locale}` : `/${locale}${path}`;
};

// Where an address opens for a visitor who chose a language, or null if it stays as it is. `/en`
// counts as an address without a language, so that it takes one redirect and not two.
export const getChosenPath = (pathname: string, chosen: Locale) => {
	const prefix = getLocalePrefix(pathname);

	if (chosen === defaultLocale || (prefix && prefix !== defaultLocale)) return null;

	const path = prefix ? pathname.slice(prefix.length + 1) || '/' : pathname;

	return getLocalizedPath(path, chosen);
};

export const buildLocaleCookie = (locale: Locale) =>
	`${LOCALE_COOKIE}=${locale}; Path=/; Max-Age=${LOCALE_COOKIE_MAX_AGE_SECONDS}; SameSite=Lax`;

export const setLocaleCookie = (locale: Locale) => {
	document.cookie = buildLocaleCookie(locale);
};

// The language the visitor chose in this browser, if any.
export const getLocaleCookie = () => {
	const name = `${LOCALE_COOKIE}=`;
	const cookie = document.cookie.split('; ').find((entry) => entry.startsWith(name));
	const value = cookie?.slice(name.length);

	return isLocale(value) ? value : undefined;
};
