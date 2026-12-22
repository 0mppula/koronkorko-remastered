import { afterEach, describe, expect, it, vi } from 'vitest';

import {
	buildLocaleCookie,
	isLocale,
	LOCALE_COOKIE,
	parseLocale,
	setLocaleCookie,
} from '@/lib/locale';

describe('isLocale', () => {
	it.each(['en', 'fi', 'sv'])('accepts %s', (value) => {
		expect(isLocale(value)).toBe(true);
	});

	it.each([undefined, null, '', 'de', 'FI', ' fi', 'fi-FI', 'en'.repeat(1000), 1, {}])(
		'rejects %s',
		(value) => {
			expect(isLocale(value)).toBe(false);
		}
	);
});

describe('parseLocale', () => {
	it.each(['en', 'fi', 'sv'] as const)('returns %s unchanged', (value) => {
		expect(parseLocale(value)).toBe(value);
	});

	it.each([undefined, null, '', 'de', 'FI', ' fi', 'fi-FI', 'en'.repeat(1000)])(
		'falls back to English for %s',
		(value) => {
			expect(parseLocale(value)).toBe('en');
		}
	);
});

describe('buildLocaleCookie', () => {
	it('uses the NEXT_LOCALE name', () => {
		expect(LOCALE_COOKIE).toBe('NEXT_LOCALE');
	});

	// One year = 365 × 24 × 60 × 60 = 31,536,000 seconds.
	it.each(['en', 'fi', 'sv'] as const)('builds a one-year, site-wide cookie for %s', (locale) => {
		expect(buildLocaleCookie(locale)).toBe(
			`NEXT_LOCALE=${locale}; Path=/; Max-Age=31536000; SameSite=Lax`
		);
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
