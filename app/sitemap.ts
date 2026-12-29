import { locales } from '@/constants/data';
import { getLanguageUrls, getPageUrl, indexedPaths } from '@/lib/pageMetadata';
import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
	return indexedPaths.flatMap((path) =>
		locales.map((locale) => ({
			url: getPageUrl(path, locale),
			alternates: { languages: getLanguageUrls(path) },
		}))
	);
}
