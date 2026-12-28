import { afterEach, describe, expect, it, vi } from 'vitest';

import { createPaymentUrl } from '@/lib/paymentLinks';

const link = 'https://buy.stripe.com/test_a';
const allowedLinks = [link, undefined];

describe('createPaymentUrl', () => {
	afterEach(() => {
		vi.unstubAllEnvs();
	});

	it.each([
		['a@example.com', `${link}?prefilled_email=a%40example.com`],
		['a+b@example.com', `${link}?prefilled_email=a%2Bb%40example.com`],
		['a&b@example.com', `${link}?prefilled_email=a%26b%40example.com`],
	])('fills in the email %s', (email, url) => {
		expect(createPaymentUrl(link, email, allowedLinks)).toBe(url);
		expect(new URL(url).searchParams.get('prefilled_email')).toBe(email);
	});

	it('keeps the parameters of the link', () => {
		const linkWithParameters = `${link}?locale=fi`;

		expect(createPaymentUrl(linkWithParameters, 'a@example.com', [linkWithParameters])).toBe(
			`${link}?locale=fi&prefilled_email=a%40example.com`
		);
	});

	it.each([
		'https://example.com/test_a',
		'https://buy.stripe.com.example.com/test_a',
		'https://buy.stripe.com/test_other',
		`${link}/`,
		`${link}?locale=fi`,
		` ${link}`,
		'//example.com',
		'mailto:a@example.com',
		'/',
		'',
		null,
		undefined,
	])('returns null for the link %j', (paymentLink) => {
		expect(createPaymentUrl(paymentLink, 'a@example.com', allowedLinks)).toBeNull();
	});

	it.each(['', null, undefined])('returns null for the email %j', (email) => {
		expect(createPaymentUrl(link, email, allowedLinks)).toBeNull();
	});

	it.each(['WEEKLY', 'MONTHLY', 'YEARLY'])('allows the %s link by default', async (period) => {
		['WEEKLY', 'MONTHLY', 'YEARLY'].forEach((name) =>
			vi.stubEnv(`NEXT_PUBLIC_STRIPE_${name}_PREMIUM_LINK`, name === period ? link : '')
		);
		vi.resetModules();
		const { createPaymentUrl } = await import('@/lib/paymentLinks');

		expect(createPaymentUrl(link, 'a@example.com')).toBe(
			`${link}?prefilled_email=a%40example.com`
		);
		expect(createPaymentUrl('https://buy.stripe.com/test_other', 'a@example.com')).toBeNull();
		expect(createPaymentUrl('', 'a@example.com')).toBeNull();
	});
});
