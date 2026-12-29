import { calculators } from '@/constants/calculators';
import { appName, siteUrl } from '@/constants/data';
import { Metadata } from 'next';

// The pages that search engines may list. The sitemap has the same ones.
export const indexedPaths: readonly string[] = [
	'/',
	'/privacy',
	...calculators.map((calculator) => `/${calculator.url}`),
];

// Drawn by app/opengraph-image.tsx.
export const pagePicture = { url: '/opengraph-image', width: 1200, height: 630, alt: appName };

interface Page {
	path: string;
	title: string;
	description?: string;
}

// Title and canonical address for listed pages, `noindex` for every other one.
export const createPageMetadata = ({ path, title, description }: Page): Metadata => {
	const fullTitle = `${title} - ${appName}`;

	if (!indexedPaths.includes(path)) {
		return { title: fullTitle, description, robots: { index: false } };
	}

	return {
		title: fullTitle,
		description,
		alternates: { canonical: path },
		openGraph: {
			type: 'website',
			siteName: appName,
			title: fullTitle,
			description,
			url: path,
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
