import { afterEach, describe, expect, it, vi } from 'vitest';

import {
	buildLocaleCookie,
	getChosenPath,
	getLocaleCookie,
	getLocalizedPath,
	isLocale,
	LOCALE_COOKIE,
	parseLocale,
	setLocaleCookie,
} from '@/lib/locale';

describe('isLocale', () => {
	it.each(['en', 'fi', 'sv', 'es', 'zh'])('accepts %s', (value) => {
		expect(isLocale(value)).toBe(true);
	});

	it.each([undefined, null, '', 'de', 'FI', ' fi', 'fi-FI', 'zh-Hans', 'en'.repeat(1000), 1, {}])(
		'rejects %s',
		(value) => {
			expect(isLocale(value)).toBe(false);
		}
	);
});

describe('parseLocale', () => {
	it.each(['en', 'fi', 'sv', 'es', 'zh'] as const)('returns %s unchanged', (value) => {
		expect(parseLocale(value)).toBe(value);
	});

	it.each([undefined, null, '', 'de', 'FI', ' fi', 'fi-FI', 'en'.repeat(1000)])(
		'falls back to English for %s',
		(value) => {
			expect(parseLocale(value)).toBe('en');
		}
	);
});

describe('getLocalizedPath', () => {
	it.each([
		['/', 'en', '/'],
		['/', 'fi', '/fi'],
		['/markup-calculator', 'en', '/markup-calculator'],
		['/markup-calculator', 'sv', '/sv/markup-calculator'],
	] as const)('%s in %s is %s', (path, locale, expected) => {
		expect(getLocalizedPath(path, locale)).toBe(expected);
	});
});

describe('getChosenPath', () => {
	it.each([
		['/', 'fi', '/fi'],
		['/markup-calculator', 'fi', '/fi/markup-calculator'],
		['/en', 'sv', '/sv'],
		['/', 'es', '/es'],
		['/', 'zh', '/zh'],
		['/en/markup-calculator', 'sv', '/sv/markup-calculator'],
		['/EN/markup-calculator', 'sv', '/sv/markup-calculator'],
		// Not languages, only addresses that start with the same letters.
		['/fishing', 'sv', '/sv/fishing'],
		['/en-calculator', 'fi', '/fi/en-calculator'],
	] as const)('sends %s to the chosen language %s', (path, chosen, expected) => {
		expect(getChosenPath(path, chosen)).toBe(expected);
	});

	it.each(['/fi', '/fi/markup-calculator', '/FI', '/sv', '/sv/markup-calculator', '/es', '/zh'])(
		'leaves %s alone, whatever was chosen',
		(path) => {
			for (const chosen of ['en', 'fi', 'sv', 'es', 'zh'] as const) {
				expect(getChosenPath(path, chosen)).toBeNull();
			}
		}
	);

	it.each(['/', '/markup-calculator', '/en/markup-calculator'])(
		'has nothing to change in %s for English',
		(path) => {
			expect(getChosenPath(path, 'en')).toBeNull();
		}
	);
});

describe('buildLocaleCookie', () => {
	it('uses the NEXT_LOCALE name', () => {
		expect(LOCALE_COOKIE).toBe('NEXT_LOCALE');
	});

	// One year = 365 × 24 × 60 × 60 = 31,536,000 seconds.
	it.each(['en', 'fi', 'sv', 'es', 'zh'] as const)(
		'builds a one-year, site-wide cookie for %s',
		(locale) => {
			expect(buildLocaleCookie(locale)).toBe(
				`NEXT_LOCALE=${locale}; Path=/; Max-Age=31536000; SameSite=Lax`
			);
		}
	);
});

describe('getLocaleCookie', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it.each([
		['NEXT_LOCALE=fi', 'fi'],
		['theme=dark; NEXT_LOCALE=sv; other=1', 'sv'],
		['NEXT_LOCALE=es', 'es'],
		['NEXT_LOCALE=zh', 'zh'],
		['', undefined],
		['NEXT_LOCALE=', undefined],
		['NEXT_LOCALE=xx', undefined],
		['MY_NEXT_LOCALE=fi', undefined],
	])('reads "%s" as %s', (cookie, expected) => {
		vi.stubGlobal('document', { cookie });

		expect(getLocaleCookie()).toBe(expected);
	});
});

describe('setLocaleCookie', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('writes the cookie to document.cookie', () => {
		const document = { cookie: '' };
		vi.stubGlobal('document', document);

		setLocaleCookie('sv');

		expect(document.cookie).toBe('NEXT_LOCALE=sv; Path=/; Max-Age=31536000; SameSite=Lax');
	});
});
