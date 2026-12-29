import { calculators } from '@/constants/calculators';
import { appName, defaultLocale, htmlLang, locales, siteUrl, type Locale } from '@/constants/data';
import { getLocalizedPath } from '@/lib/locale';
import { Metadata } from 'next';

// The pages that search engines may list, without a language. The sitemap has the same ones.
export const indexedPaths: readonly string[] = [
	'/',
	'/privacy',
	...calculators.map((calculator) => `/${calculator.url}`),
];

// Drawn by app/opengraph-image.tsx.
export const pagePicture = { url: '/opengraph-image', width: 1200, height: 630, alt: appName };

export const getPageUrl = (path: string, locale: Locale) =>
	`${siteUrl}${getLocalizedPath(path, locale)}`;

// The addresses of one page for search engines: every language lists all of them, itself too, and
// `x-default` is the one for everybody else.
export const getLanguageUrls = (path: string): Record<string, string> => ({
	...Object.fromEntries(locales.map((locale) => [htmlLang[locale], getPageUrl(path, locale)])),
	'x-default': getPageUrl(path, defaultLocale),
});

interface Page {
	// The address without a language.
	path: string;
	locale: Locale;
	title: string;
	description?: string;
}

// Title and addresses for listed pages, `noindex` for every other one.
export const createPageMetadata = ({ path, locale, title, description }: Page): Metadata => {
	const fullTitle = `${title} - ${appName}`;

	if (!indexedPaths.includes(path)) {
		return {
			title: fullTitle,
			description,
			robots: { index: false },
			// Next.js finds the picture in app/, where it doesn't know metadataBase of the layout.
			openGraph: { images: [pagePicture] },
		};
	}

	const localizedPath = getLocalizedPath(path, locale);

	return {
		title: fullTitle,
		description,
		alternates: { canonical: localizedPath, languages: getLanguageUrls(path) },
		openGraph: {
			type: 'website',
			siteName: appName,
			title: fullTitle,
			description,
			url: localizedPath,
			// A page's openGraph replaces the one of the layout, and the shared picture with it.
			images: [pagePicture],
		},
	};
};

// Tells search engines the name to show above a result. Only the landing page has it.
export const websiteStructuredData = {
	'@context': 'https://schema.org',
	'@type': 'WebSite',
	name: appName,
	url: `${siteUrl}/`,
};
