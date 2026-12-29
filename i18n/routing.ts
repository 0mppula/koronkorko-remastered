import { defaultLocale, locales } from '@/constants/data';
import { defineRouting } from 'next-intl/routing';

// English addresses have no prefix. Everything next-intl could decide by itself is off: proxy.ts
// reads the cookie, only useLanguage writes it, and lib/pageMetadata.ts lists the other languages.
export const routing = defineRouting({
	locales,
	defaultLocale,
	localePrefix: 'as-needed',
	localeCookie: false,
	localeDetection: false,
	alternateLinks: false,
});
