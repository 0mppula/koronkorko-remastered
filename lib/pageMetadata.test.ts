import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';

import robots from '@/app/robots';
import sitemap from '@/app/sitemap';
import { calculators } from '@/constants/calculators';
import { htmlLang, locales } from '@/constants/data';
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

const picture = { url: '/opengraph-image', width: 1200, height: 630, alt: 'KoronKorko' };

describe('createPageMetadata', () => {
	it.each([
		['en', '/crosswind-calculator'],
		['fi', '/fi/crosswind-calculator'],
		['sv', '/sv/crosswind-calculator'],
		['es', '/es/crosswind-calculator'],
		['zh', '/zh/crosswind-calculator'],
	] as const)(
		'gives a listed page in %s its own address and all languages',
		(locale, address) => {
			const metadata = createPageMetadata({
				path: '/crosswind-calculator',
				locale,
				title: 'Crosswind Calculator',
				description: 'Wind components.',
			});

			expect(metadata).toEqual({
				title: 'Crosswind Calculator - KoronKorko',
				description: 'Wind components.',
				alternates: {
					canonical: address,
					languages: {
						en: 'https://www.koronkorko.com/crosswind-calculator',
						fi: 'https://www.koronkorko.com/fi/crosswind-calculator',
						sv: 'https://www.koronkorko.com/sv/crosswind-calculator',
						es: 'https://www.koronkorko.com/es/crosswind-calculator',
						'zh-Hans': 'https://www.koronkorko.com/zh/crosswind-calculator',
						'x-default': 'https://www.koronkorko.com/crosswind-calculator',
					},
				},
				openGraph: {
					type: 'website',
					siteName: 'KoronKorko',
					title: 'Crosswind Calculator - KoronKorko',
					description: 'Wind components.',
					url: address,
					images: [picture],
				},
			});
		}
	);

	it.each(['/thank-you', '/auth/callback', '/account', '/[...rest]'])(
		'keeps %s out of search',
		(path) => {
			const metadata = createPageMetadata({
				path,
				locale: 'fi',
				title: 'Title',
				description: 'Text.',
			});

			expect(metadata).toEqual({
				title: 'Title - KoronKorko',
				description: 'Text.',
				robots: { index: false },
				openGraph: { images: [picture] },
			});
		}
	);

	it.each([
		['/', 'en', '/'],
		['/', 'fi', '/fi'],
		['/privacy', 'sv', '/sv/privacy'],
	] as const)('lists %s in %s', (path, locale, address) => {
		const metadata = createPageMetadata({ path, locale, title: 'Title' });

		expect(metadata.alternates?.canonical).toBe(address);
		expect(metadata.robots).toBeUndefined();
	});
});

describe('pages', () => {
	it('has every calculator folder in constants/calculators.ts, and the other way round', () => {
		const folders = pages.filter((page) => page.isCalculator).map((page) => page.path);

		expect(folders.sort()).toEqual(calculators.map(({ url }) => `/${url}`).sort());
	});

	it.each(pages)('$path passes its own address to createPageMetadata', (page) => {
		expect(page.source).toContain('return createPageMetadata({');
		expect(page.source).toContain('locale: await getLocale(),');
		expect(page.source).toContain(
			page.isCalculator
				? `getCalculatorWithPathname('${page.path.slice(1)}')`
				: `path: '${page.path}'`
		);
	});
});

describe('sitemap', () => {
	const paths = ['/', '/privacy', ...calculators.map(({ url }) => `/${url}`)];

	it('has the landing page, the privacy page and every calculator once per language', () => {
		const site = 'https://www.koronkorko.com';

		expect(sitemap().map(({ url }) => url)).toEqual(
			paths.flatMap((path) => [
				`${site}${path}`,
				`${site}/fi${path === '/' ? '' : path}`,
				`${site}/sv${path === '/' ? '' : path}`,
				`${site}/es${path === '/' ? '' : path}`,
				`${site}/zh${path === '/' ? '' : path}`,
			])
		);
		expect(new Set(paths).size).toBe(paths.length);
	});

	it('names the same addresses in every language of a page, its own too', () => {
		const entries = sitemap();

		paths.forEach((_, index) => {
			const versions = entries.slice(index * locales.length, (index + 1) * locales.length);
			const [first, ...others] = versions.map(({ alternates }) => alternates?.languages);

			expect(first).toEqual({
				...Object.fromEntries(versions.map(({ url }, i) => [htmlLang[locales[i]], url])),
				'x-default': versions[0].url,
			});
			others.forEach((languages) => expect(languages).toEqual(first));
		});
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
