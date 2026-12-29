import axios, { AxiosError } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
	deleteAccount,
	getAccount,
	getMissingConsent,
	giveConsent,
	withdrawConsent,
} from '@/lib/queryFns/account';

vi.mock('axios', async (importOriginal) => ({
	...(await importOriginal<typeof import('axios')>()),
	default: { get: vi.fn(), post: vi.fn(), delete: vi.fn() },
}));

const createError = (status: number, data: unknown) =>
	new AxiosError('Failed', undefined, undefined, undefined, {
		status,
		data,
	} as AxiosError['response']);

beforeEach(() => {
	vi.resetAllMocks();
});

describe('requests', () => {
	it('getAccount returns the account', async () => {
		vi.mocked(axios.get).mockResolvedValue({ data: { name: 'Test' } });

		expect(await getAccount()).toEqual({ name: 'Test' });
		expect(axios.get).toHaveBeenCalledWith('/api/account');
	});

	it('the others send what the route handlers expect', async () => {
		await deleteAccount();
		await giveConsent('body');
		await withdrawConsent('body');

		expect(vi.mocked(axios.post).mock.calls).toEqual([['/api/consents', { kind: 'body' }]]);
		expect(vi.mocked(axios.delete).mock.calls).toEqual([
			['/api/account', { data: { confirm: 'DELETE' } }],
			['/api/consents', { data: { kind: 'body' } }],
		]);
	});
});

describe('getMissingConsent', () => {
	it('returns the kind of consent that saving needs', () => {
		const error = createError(403, { error: '…', code: 'consentRequired', kind: 'body' });

		expect(getMissingConsent(error)).toBe('body');
	});

	it.each([
		['another status', createError(400, { code: 'consentRequired', kind: 'body' })],
		['another reason', createError(403, { code: 'other', kind: 'body' })],
		['a kind without a question', createError(403, { code: 'consentRequired', kind: 'other' })],
		['no body', createError(403, undefined)],
		['no answer', new AxiosError('Network Error')],
		['another error', new Error('You have reached the maximum number')],
		['nothing', undefined],
	])('returns undefined for %s', (_, error) => {
		expect(getMissingConsent(error)).toBeUndefined();
	});
});
