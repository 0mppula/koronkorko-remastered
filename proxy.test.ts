import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';

import proxy, { config } from '@/proxy';

const origin = 'http://localhost';

const open = (path: string, cookie?: string, headers?: Record<string, string>) => {
	const response = proxy(
		new NextRequest(`${origin}${path}`, {
			headers: { ...headers, ...(cookie && { cookie: `NEXT_LOCALE=${cookie}` }) },
		})
	);

	return {
		status: response.status,
		redirect: response.headers.get('location')?.replace(origin, ''),
		// The folder in app/[locale]/ that answers. Without a rewrite it's the address itself.
		page: response.headers.get('x-middleware-rewrite')?.replace(origin, '') ?? path,
		headers: [...response.headers.keys()],
	};
};

describe('proxy', () => {
	it.each([
		['/', undefined, '/en'],
		['/', 'en', '/en'],
		['/', 'xx', '/en'],
		['/markup-calculator', undefined, '/en/markup-calculator'],
		['/?q=loan', undefined, '/en?q=loan'],
		['/fi', undefined, '/fi'],
		['/fi/markup-calculator', undefined, '/fi/markup-calculator'],
		['/fi/markup-calculator', 'sv', '/fi/markup-calculator'],
		['/sv', 'fi', '/sv'],
		['/es/markup-calculator', 'fi', '/es/markup-calculator'],
		['/zh/markup-calculator', 'fi', '/zh/markup-calculator'],
		// Unknown addresses: app/[locale]/[...rest] shows the 404 page.
		['/de', undefined, '/en/de'],
		['/fi/does-not-exist', undefined, '/fi/does-not-exist'],
	])('opens %s with the cookie %s', (path, cookie, page) => {
		expect(open(path, cookie)).toMatchObject({ status: 200, redirect: undefined, page });
	});

	it.each([
		['/', 'fi', '/fi'],
		['/markup-calculator?q=1', 'fi', '/fi/markup-calculator?q=1'],
		['/thank-you', 'fi', '/fi/thank-you'],
		['/', 'es', '/es'],
		['/', 'zh', '/zh'],
		['/auth/callback?callbackUrl=x', 'sv', '/sv/auth/callback?callbackUrl=x'],
		['/en/markup-calculator', undefined, '/markup-calculator'],
		['/en/markup-calculator', 'en', '/markup-calculator'],
		['/en', undefined, '/'],
		// Straight to the end, not by way of the address without a language.
		['/en/markup-calculator', 'fi', '/fi/markup-calculator'],
		['/FI', undefined, '/fi'],
		['/FI', 'sv', '/fi'],
	])('sends %s with the cookie %s to %s, in one step', (path, cookie, target) => {
		expect(open(path, cookie)).toMatchObject({ status: 307, redirect: target });
		expect(open(target, cookie).redirect).toBeUndefined();
	});

	it("doesn't use the language of the browser", () => {
		expect(open('/', undefined, { 'accept-language': 'fi' })).toMatchObject({
			status: 200,
			page: '/en',
		});
	});

	it('neither changes the choice nor lists the other languages', () => {
		for (const path of ['/', '/fi', '/sv/markup-calculator', '/en']) {
			const { headers } = open(path, 'fi');

			expect(headers).not.toContain('set-cookie');
			expect(headers).not.toContain('link');
		}
	});
});

describe('matcher', () => {
	const matches = (path: string) =>
		config.matcher.some((matcher) => new RegExp(`^${matcher}$`).test(path));

	it.each(['/', '/fi', '/markup-calculator', '/sv/privacy', '/auth/callback', '/de'])(
		'runs for the page %s',
		(path) => {
			expect(matches(path)).toBe(true);
		}
	);

	it.each([
		'/api/markup-calculations',
		'/api/auth/session',
		'/_next/static/chunks/a.js',
		'/_vercel/insights/view',
		'/icon.png',
		'/sitemap.xml',
		'/robots.txt',
		'/manifest.webmanifest',
		'/opengraph-image',
	])('skips %s', (path) => {
		expect(matches(path)).toBe(false);
	});
});
