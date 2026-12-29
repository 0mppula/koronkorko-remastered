import { siteUrl } from '@/constants/data';
import { MetadataRoute } from 'next';

// Pages with `noindex` aren't blocked here: a page must stay readable for it to be seen.
export default function robots(): MetadataRoute.Robots {
	return {
		rules: { userAgent: '*', allow: '/' },
		sitemap: `${siteUrl}/sitemap.xml`,
	};
}
