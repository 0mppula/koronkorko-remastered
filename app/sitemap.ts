import { siteUrl } from '@/constants/data';
import { indexedPaths } from '@/lib/pageMetadata';
import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
	return indexedPaths.map((path) => ({ url: `${siteUrl}${path}` }));
}
