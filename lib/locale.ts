import { defaultLocale, type Locale, locales } from '@/constants/data';

export const LOCALE_COOKIE = 'NEXT_LOCALE';

const LOCALE_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

export const isLocale = (value: unknown): value is Locale =>
	locales.some((locale) => locale === value);

export const parseLocale = (value?: string | null): Locale =>
	isLocale(value) ? value : defaultLocale;

export const buildLocaleCookie = (locale: Locale) =>
	`${LOCALE_COOKIE}=${locale}; Path=/; Max-Age=${LOCALE_COOKIE_MAX_AGE_SECONDS}; SameSite=Lax`;

export const setLocaleCookie = (locale: Locale) => {
	document.cookie = buildLocaleCookie(locale);
};
