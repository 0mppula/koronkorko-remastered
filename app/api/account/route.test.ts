import { Prisma } from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getAuthSession } from '@/app/actions/auth';
import { createMemoryDb } from '@/lib/memoryDb';
import { GET as GET_DATA } from './data/route';
import { DELETE, GET } from './route';

const { memory } = vi.hoisted(() => ({ memory: {} as ReturnType<typeof createMemoryDb> }));

vi.mock('next/headers', () => ({
	cookies: async () => ({ get: () => undefined }),
	headers: async () => new Headers(),
}));

vi.mock('@/app/actions/auth', () => ({ getAuthSession: vi.fn() }));

vi.mock('@/lib/db', async () => {
	const { createMemoryDb } = await import('@/lib/memoryDb');

	return { default: Object.assign(memory, createMemoryDb()).db };
});

type Session = Awaited<ReturnType<typeof getAuthSession>>;

const USER_ID = 'a'.repeat(24);
const OTHER_USER_ID = 'b'.repeat(24);

const storeUser = (user: { plan?: string | null; customerId?: string | null } = {}) => {
	memory.state.records.user = [
		{ id: USER_ID, name: 'Test', email: 'test@example.com', plan: 'free', ...user },
		{ id: OTHER_USER_ID, name: 'Other', plan: 'free' },
	];
};

const createRecords = (count: number, userId = USER_ID) =>
	Array.from({ length: count }, (_, index) => ({ id: `${userId[0]}${index}`, userId }));

const deleteAccount = (body: unknown = { confirm: 'DELETE' }) =>
	DELETE(new Request('http://localhost', { method: 'DELETE', body: JSON.stringify(body) }));

beforeEach(() => {
	Object.assign(memory.state, {
		records: {},
		unreadable: [],
		queries: [],
		transactions: [],
	});
	storeUser();
	vi.mocked(getAuthSession).mockResolvedValue({ user: { id: USER_ID } } as Session);
});

describe('GET /api/account', () => {
	it('counts the saves of the user and what each consent covers', async () => {
		Object.assign(memory.state.records, {
			markupCalculation: [...createRecords(2), ...createRecords(3, OTHER_USER_ID)],
			heartRateZonesCalculation: createRecords(3),
			caloriesBurnedCalculation: createRecords(1),
			calculation: createRecords(1).map((record) => ({
				...record,
				calculator: 'percentage',
			})),
			consent: [
				{ userId: USER_ID, kind: 'body', grantedAt: new Date(5), withdrawnAt: null },
				{ userId: OTHER_USER_ID, kind: 'body', withdrawnAt: null },
			],
		});

		const response = await GET();

		expect(response.status).toBe(200);
		expect(await response.json()).toEqual({
			name: 'Test',
			email: 'test@example.com',
			plan: 'free',
			canDelete: true,
			savedCount: 7,
			consents: [{ kind: 'body', grantedAt: '1970-01-01T00:00:00.005Z', savedCount: 4 }],
		});
	});

	it('leaves out withdrawn consents', async () => {
		memory.state.records.consent = [{ userId: USER_ID, kind: 'body', withdrawnAt: new Date() }];

		expect(await (await GET()).json()).toMatchObject({ savedCount: 0, consents: [] });
	});

	it.each([
		{ plan: 'free', customerId: null, canDelete: true },
		{ plan: null, customerId: null, canDelete: true },
		{ plan: 'premium', customerId: 'cus_1', canDelete: false },
		{ plan: 'premium', customerId: null, canDelete: false },
		{ plan: 'free', customerId: 'cus_1', canDelete: false },
	])('plan $plan, customer $customerId: canDelete $canDelete', async ({ canDelete, ...user }) => {
		storeUser(user);

		expect(await (await GET()).json()).toMatchObject({ canDelete });
	});
});

describe('DELETE /api/account', () => {
	it('deletes the subscription and then the user, in one transaction', async () => {
		memory.state.records.subscription = [{ userId: USER_ID }, { userId: OTHER_USER_ID }];

		const response = await deleteAccount();

		expect(response.status).toBe(204);
		expect(memory.state.transactions).toEqual([['subscription.deleteMany', 'user.delete']]);
		expect(memory.state.queries.filter((name) => name.includes('delete'))).toHaveLength(2);
		expect(memory.state.records).toMatchObject({
			user: [{ id: OTHER_USER_ID }],
			subscription: [{ userId: OTHER_USER_ID }],
		});
	});

	it.each([
		{ plan: 'premium', customerId: null },
		{ plan: 'free', customerId: 'cus_1' },
	])('answers 409 and deletes nothing with %j', async (user) => {
		storeUser(user);

		const response = await deleteAccount();

		expect(response.status).toBe(409);
		expect(await response.json()).toEqual({
			error: "You can't delete your account while a subscription is running",
		});
		expect(memory.state.transactions).toEqual([]);
	});

	it.each([{}, { confirm: 'delete' }, { confirm: 'DELETE ' }, { confirm: true }])(
		'answers 400 for %j and deletes nothing',
		async (body) => {
			const response = await deleteAccount(body);

			expect(response.status).toBe(400);
			expect(await response.json()).toEqual({ error: 'Type DELETE to confirm' });
			expect(memory.state.queries).toEqual([]);
		}
	);

	// A model that is forgotten here would keep the data of deleted users, or make deleting fail.
	it('reaches every model with a userId', () => {
		const models = Prisma.dmmf.datamodel.models.filter(({ fields }) =>
			fields.some(({ name }) => name === 'userId')
		);
		const withoutCascade = models
			.filter(
				({ fields }) =>
					!fields.some(
						({ type, relationOnDelete }) =>
							type === 'User' && relationOnDelete === 'Cascade'
					)
			)
			.map(({ name }) => name);

		expect(models.length).toBeGreaterThan(30);
		expect(withoutCascade).toEqual(['Subscription']);
	});
});

describe('GET /api/account/data', () => {
	const download = async () => {
		const response = await GET_DATA();

		return { response, text: await response.text() };
	};

	it('is a file that is not kept in a cache', async () => {
		vi.useFakeTimers({ now: new Date('2027-01-05T10:00:00Z') });

		const { response } = await download();

		vi.useRealTimers();
		expect(response.status).toBe(200);
		expect(Object.fromEntries(response.headers)).toMatchObject({
			'content-type': 'application/json',
			'content-disposition': 'attachment; filename="koronkorko-data-2027-01-05.json"',
			'cache-control': 'no-store',
		});
	});

	it('contains everything of the user, grouped by calculator, and nothing of others', async () => {
		const consent = { userId: USER_ID, kind: 'body', withdrawnAt: null };
		const percentage = { userId: USER_ID, calculator: 'percentage', formData: { from: 80 } };
		Object.assign(memory.state.records, {
			subscription: [{ userId: USER_ID, period: 'monthly' }],
			consent: [consent, { ...consent, userId: OTHER_USER_ID }],
			markupCalculation: [...createRecords(1), ...createRecords(1, OTHER_USER_ID)],
			calculation: [percentage],
		});

		const { text } = await download();

		expect(JSON.parse(text)).toEqual({
			user: { id: USER_ID, name: 'Test', email: 'test@example.com', plan: 'free' },
			signIn: [],
			subscription: { userId: USER_ID, period: 'monthly' },
			consents: [consent],
			calculations: { markup: createRecords(1), percentage: [percentage] },
		});
		expect(text).not.toContain(OTHER_USER_ID);
	});

	it('contains the sign-in service without its keys', async () => {
		memory.state.records.account = [
			{
				userId: USER_ID,
				provider: 'github',
				providerAccountId: '42',
				access_token: 'secret-1',
				refresh_token: 'secret-2',
				id_token: 'secret-3',
				session_state: 'secret-4',
			},
		];

		const { text } = await download();

		expect(JSON.parse(text).signIn).toEqual([{ provider: 'github', providerAccountId: '42' }]);
		expect(text).not.toMatch(/access_token|refresh_token|id_token|secret/);
	});

	it("still contains calculations that Prisma can't read", async () => {
		memory.state.unreadable = ['heartRateZonesCalculation', 'calculation'];
		Object.assign(memory.state.records, {
			heartRateZonesCalculation: [...createRecords(2), ...createRecords(1, OTHER_USER_ID)],
			markupCalculation: createRecords(1),
			calculation: [{ userId: USER_ID, calculator: 'percentage' }],
		});

		const { response, text } = await download();

		expect(response.status).toBe(200);
		expect(JSON.parse(text).calculations).toEqual({
			heartRateZones: createRecords(2),
			markup: createRecords(1),
			percentage: [{ userId: USER_ID, calculator: 'percentage' }],
		});
	});

	// So that the data of a new model can't be forgotten.
	it('reads every model with a userId', async () => {
		await download();

		const models = Prisma.dmmf.datamodel.models
			.filter(({ fields }) => fields.some(({ name }) => name === 'userId'))
			.map(({ name }) => name[0].toLowerCase() + name.slice(1));
		const readModels = new Set(memory.state.queries.map((name) => name.split('.')[0]));

		expect(models.filter((model) => !readModels.has(model))).toEqual([]);
	});
});

describe('every account route', () => {
	it('answers 401 without a user', async () => {
		vi.mocked(getAuthSession).mockResolvedValue(null);

		const responses = await Promise.all([GET(), GET_DATA(), deleteAccount()]);

		expect(responses.map(({ status }) => status)).toEqual([401, 401, 401]);
		expect(memory.state.queries).toEqual([]);
	});
});
