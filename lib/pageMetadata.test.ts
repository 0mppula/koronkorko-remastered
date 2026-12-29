import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';

import robots from '@/app/robots';
import sitemap from '@/app/sitemap';
import { calculators } from '@/constants/calculators';
import { createPageMetadata } from '@/lib/pageMetadata';

const pagesFolder = join(__dirname, '../app/[locale]');

// Every page.tsx with its address, without the `(folders)` that aren't in the address.
const pages = readdirSync(pagesFolder, { recursive: true, encoding: 'utf8' })
	.filter((file) => /(^|[\\/])page\.tsx$/.test(file))
	.map((file) => ({
		path: `/${dirname(file)
			.split(/[\\/]/)
			.filter((folder) => folder !== '.' && !folder.startsWith('('))
			.join('/')}`,
		isCalculator: file.startsWith('(calculators)'),
		source: readFileSync(join(pagesFolder, file), 'utf8'),
	}));

describe('createPageMetadata', () => {
	it('gives a listed page its own address and Open Graph data', () => {
		const metadata = createPageMetadata({
			path: '/crosswind-calculator',
			title: 'Crosswind Calculator',
			description: 'Wind components.',
		});

		expect(metadata).toEqual({
			title: 'Crosswind Calculator - KoronKorko',
			description: 'Wind components.',
			alternates: { canonical: '/crosswind-calculator' },
			openGraph: {
				type: 'website',
				siteName: 'KoronKorko',
				title: 'Crosswind Calculator - KoronKorko',
				description: 'Wind components.',
				url: '/crosswind-calculator',
				images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'KoronKorko' }],
			},
		});
	});

	it.each(['/thank-you', '/auth/callback', '/account'])('keeps %s out of search', (path) => {
		const metadata = createPageMetadata({ path, title: 'Title', description: 'Text.' });

		expect(metadata).toEqual({
			title: 'Title - KoronKorko',
			description: 'Text.',
			robots: { index: false },
		});
	});

	it('lists the landing page and the privacy page', () => {
		for (const path of ['/', '/privacy']) {
			const metadata = createPageMetadata({ path, title: 'Title' });

			expect(metadata.alternates).toEqual({ canonical: path });
			expect(metadata.robots).toBeUndefined();
		}
	});
});

describe('pages', () => {
	it('has every calculator folder in constants/calculators.ts, and the other way round', () => {
		const folders = pages.filter((page) => page.isCalculator).map((page) => page.path);

		expect(folders.sort()).toEqual(calculators.map(({ url }) => `/${url}`).sort());
	});

	it.each(pages)('$path passes its own address to createPageMetadata', (page) => {
		expect(page.source).toContain('return createPageMetadata({');
		expect(page.source).toContain(
			page.isCalculator
				? `getCalculatorWithPathname('${page.path.slice(1)}')`
				: `path: '${page.path}'`
		);
	});
});

describe('sitemap', () => {
	it('has the landing page, the privacy page and every calculator once, and no other page', () => {
		expect(sitemap().map(({ url }) => url)).toEqual([
			'https://www.koronkorko.com/',
			'https://www.koronkorko.com/privacy',
			...calculators.map(({ url }) => `https://www.koronkorko.com/${url}`),
		]);
		expect(new Set(calculators.map(({ url }) => url)).size).toBe(calculators.length);
	});
});

describe('robots', () => {
	it('allows every page and names the sitemap', () => {
		expect(robots()).toEqual({
			rules: { userAgent: '*', allow: '/' },
			sitemap: 'https://www.koronkorko.com/sitemap.xml',
		});
	});
});
