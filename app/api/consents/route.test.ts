import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getAuthSession } from '@/app/actions/auth';
import { CONSENT_TEXT_VERSION } from '@/constants/consent';
import { createMemoryDb } from '@/lib/memoryDb';
import { DELETE, POST } from './route';

const { localeCookie, localeHeader, memory } = vi.hoisted(() => ({
	localeCookie: { value: undefined as string | undefined },
	localeHeader: { value: undefined as string | undefined },
	memory: {} as ReturnType<typeof createMemoryDb>,
}));

vi.mock('next/headers', () => ({
	cookies: async () => ({
		get: (name: string) =>
			localeCookie.value === undefined ? undefined : { name, value: localeCookie.value },
	}),
	headers: async () =>
		new Headers(localeHeader.value === undefined ? {} : { 'X-Locale': localeHeader.value }),
}));

vi.mock('@/app/actions/auth', () => ({ getAuthSession: vi.fn() }));

vi.mock('@/lib/db', async () => {
	const { createMemoryDb } = await import('@/lib/memoryDb');

	return { default: Object.assign(memory, createMemoryDb()).db };
});

type Session = Awaited<ReturnType<typeof getAuthSession>>;

const USER_ID = 'a'.repeat(24);
const OTHER_USER_ID = 'b'.repeat(24);

const createRequest = (body: unknown) =>
	new Request('http://localhost', { method: 'POST', body: JSON.stringify(body) });

const give = (body: unknown = { kind: 'body' }) => POST(createRequest(body));
const withdraw = (body: unknown = { kind: 'body' }) => DELETE(createRequest(body));

beforeEach(() => {
	Object.assign(memory.state, { records: {}, queries: [], transactions: [], lastId: 0 });
	localeCookie.value = undefined;
	localeHeader.value = undefined;
	vi.mocked(getAuthSession).mockResolvedValue({ user: { id: USER_ID } } as Session);
});

describe('POST /api/consents', () => {
	it('stores the version, the language and an empty withdrawal', async () => {
		// The page was in Finnish, so that is the text the user agreed to.
		localeHeader.value = 'fi';
		localeCookie.value = 'sv';

		const response = await give({ kind: 'body', userId: OTHER_USER_ID, textVersion: 99 });

		expect(response.status).toBe(200);
		expect(memory.state.records.consent).toStrictEqual([
			{
				id: expect.any(String),
				userId: USER_ID,
				kind: 'body',
				textVersion: CONSENT_TEXT_VERSION,
				locale: 'fi',
				grantedAt: expect.any(Date),
				// Not missing: a filter for null doesn't find a missing field in MongoDB.
				withdrawnAt: null,
			},
		]);
	});

	it('returns an active consent instead of storing a second one', async () => {
		const first = await (await give()).json();
		const second = await (await give()).json();

		expect(second).toEqual(first);
		expect(memory.state.records.consent).toHaveLength(1);
	});

	it.each([
		['to an older text', { textVersion: CONSENT_TEXT_VERSION - 1, withdrawnAt: null }],
		['that was withdrawn', { textVersion: CONSENT_TEXT_VERSION, withdrawnAt: new Date() }],
	])('stores a new consent next to one %s', async (_, consent) => {
		memory.state.records.consent = [{ userId: USER_ID, kind: 'body', ...consent }];

		await give();

		expect(memory.state.records.consent).toHaveLength(2);
	});

	it("doesn't take another user's consent for the own one", async () => {
		memory.state.records.consent = [
			{
				userId: OTHER_USER_ID,
				kind: 'body',
				textVersion: CONSENT_TEXT_VERSION,
				withdrawnAt: null,
			},
		];

		await give();

		expect(memory.state.records.consent.map(({ userId }) => userId)).toEqual([
			OTHER_USER_ID,
			USER_ID,
		]);
	});
});

describe('DELETE /api/consents', () => {
	it('deletes only what the consent covers, and only of this user', async () => {
		const records = () => [
			{ id: '1', userId: USER_ID },
			{ id: '2', userId: OTHER_USER_ID },
		];
		memory.state.records = {
			heartRateZonesCalculation: records(),
			caloriesBurnedCalculation: records(),
			oneRepMaxCalculation: records(),
			runningPaceCalculation: records(),
			calculation: records(),
		};
		await give();

		const response = await withdraw();

		expect(response.status).toBe(204);
		expect(memory.state.records).toMatchObject({
			heartRateZonesCalculation: [{ id: '2' }],
			caloriesBurnedCalculation: [{ id: '2' }],
			oneRepMaxCalculation: [{ id: '1' }, { id: '2' }],
			runningPaceCalculation: [{ id: '1' }, { id: '2' }],
			calculation: [{ id: '1' }, { id: '2' }],
		});
	});

	it('does all of it in one transaction', async () => {
		await withdraw();

		expect(memory.state.transactions).toEqual([
			[
				'consent.updateMany',
				'heartRateZonesCalculation.deleteMany',
				'caloriesBurnedCalculation.deleteMany',
			],
		]);
		expect(memory.state.queries).toHaveLength(3);
	});

	it('keeps the record and withdraws every active consent, also to older texts', async () => {
		const withdrawnAt = new Date(0);
		const consent = { userId: USER_ID, kind: 'body', textVersion: CONSENT_TEXT_VERSION };
		memory.state.records.consent = [
			{ ...consent, withdrawnAt },
			{ ...consent, textVersion: CONSENT_TEXT_VERSION - 1, withdrawnAt: null },
			{ ...consent, withdrawnAt: null },
			{ ...consent, userId: OTHER_USER_ID, withdrawnAt: null },
		];

		await withdraw();

		expect(memory.state.records.consent.map((record) => record.withdrawnAt)).toEqual([
			withdrawnAt,
			expect.any(Date),
			expect.any(Date),
			null,
		]);
		expect(memory.state.records.consent[1].withdrawnAt).not.toEqual(withdrawnAt);
	});
});

describe('both', () => {
	it.each([{}, { kind: 'BODY' }, { kind: 'training' }, { kind: null }, { kind: ['body'] }])(
		'answer 400 for %j and change nothing',
		async (body) => {
			for (const response of [await give(body), await withdraw(body)]) {
				expect(response.status).toBe(400);
				expect(await response.json()).toEqual({ error: 'Unknown consent' });
			}

			expect(memory.state.queries).toEqual([]);
		}
	);

	it('answer 401 without a user', async () => {
		vi.mocked(getAuthSession).mockResolvedValue(null);

		expect([(await give()).status, (await withdraw()).status]).toEqual([401, 401]);
		expect(memory.state.queries).toEqual([]);
	});
});
