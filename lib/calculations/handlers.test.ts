import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getAuthSession } from '@/app/actions/auth';
import { getCalculationsQueryKey } from '@/constants/api';
import { calculators } from '@/constants/calculators';
import { CONSENT_TEXT_VERSION } from '@/constants/consent';
import {
	createCalculation,
	deleteCalculation,
	listCalculations,
	updateCalculation,
} from './handlers';
import { getCalculationEntry } from './registry';

type Fields = Record<string, unknown>;
type StoredRecord = Fields & { id: string; userId: string; createdAt: Date };

const { memory } = vi.hoisted(() => ({
	memory: {
		records: {} as Record<string, StoredRecord[]>,
		lastId: 0,
		// The time of the next record, in ms.
		now: 0,
		msBetweenRecords: 1,
		// Requests whose counts wait for each other, so that all of them pass the check.
		simultaneousCounts: 1,
		waitingCounts: [] as (() => void)[],
		// Holds back the next insert, after its time and id are set.
		insertAfter: undefined as Promise<void> | undefined,
		reverse: false,
	},
}));

vi.mock('next/headers', () => ({
	cookies: async () => ({ get: () => undefined }),
	headers: async () => new Headers(),
}));

vi.mock('@/app/actions/auth', () => ({ getAuthSession: vi.fn() }));

// Prisma in memory, for any model name.
vi.mock('@/lib/db', async () => {
	const { Prisma } = await import('@prisma/client');

	const getRecords = (model: string) => (memory.records[model] ??= []);
	const matches = (where: Fields) => (record: Fields) =>
		Object.entries(where).every(([field, value]) => {
			const { gte } = Object(value) as { gte?: number };

			return gte === undefined ? record[field] === value : (record[field] as number) >= gte;
		});
	const findOne = (model: string, where: Fields) => {
		const record = getRecords(model).find(matches(where));

		if (record) return record;

		throw new Prisma.PrismaClientKnownRequestError('Record not found', {
			code: 'P2025',
			clientVersion: 'test',
		});
	};

	const createDelegate = (model: string) => ({
		count: async ({ where }: { where: Fields }) => {
			const count = getRecords(model).filter(matches(where)).length;

			await new Promise<void>((resolve) => {
				memory.waitingCounts.push(resolve);

				if (memory.waitingCounts.length >= memory.simultaneousCounts) {
					memory.waitingCounts.splice(0).forEach((release) => release());
				}
			});

			return count;
		},
		findFirst: async ({ where }: { where: Fields }) =>
			getRecords(model).find(matches(where)) ?? null,
		findMany: async ({
			where,
			orderBy = [],
			take,
		}: {
			where: Fields;
			orderBy?: Record<string, 'asc'>[];
			take?: number;
		}) => {
			const found = getRecords(model).filter(matches(where));

			// MongoDB promises no order for records that are equal in orderBy.
			memory.reverse = !memory.reverse;
			if (memory.reverse) found.reverse();

			found.sort((a, b) => {
				for (const field of orderBy.flatMap(Object.keys)) {
					if (a[field]! < b[field]!) return -1;
					if (a[field]! > b[field]!) return 1;
				}

				return 0;
			});

			return found.slice(0, take);
		},
		create: async ({ data }: { data: Fields & { userId: string } }) => {
			const record = {
				...data,
				id: (++memory.lastId).toString(16).padStart(24, '0'),
				createdAt: new Date(memory.now),
			};
			const { insertAfter } = memory;

			memory.now += memory.msBetweenRecords;
			memory.insertAfter = undefined;
			await insertAfter;
			getRecords(model).push(record);

			return record;
		},
		update: async ({ where, data }: { where: Fields; data: Fields }) => {
			const given = Object.entries(data).filter(([, value]) => value !== undefined);

			return Object.assign(findOne(model, where), Object.fromEntries(given));
		},
		delete: async ({ where }: { where: Fields }) => {
			const record = findOne(model, where);

			memory.records[model] = getRecords(model).filter((other) => other !== record);

			return record;
		},
	});

	return {
		default: new Proxy({}, { get: (_, model: string) => createDelegate(model) }),
	};
});

type Session = Awaited<ReturnType<typeof getAuthSession>>;

const USER_ID = 'a'.repeat(24);
const OTHER_USER_ID = 'b'.repeat(24);
const LIMIT_MESSAGE = 'You have reached the maximum number of calculations allowed for your plan.';

const signIn = (user: { id?: string; plan?: string }) =>
	vi.mocked(getAuthSession).mockResolvedValue({ user } as Session);

const createRequest = (body: unknown) =>
	new Request('http://localhost', {
		method: 'POST',
		body: typeof body === 'string' ? body : JSON.stringify(body),
	});

const crosswind = { runwayHeading: 270, windDirection: 300, windSpeed: 20 };
const markup = { cost: 10, salesPrice: 15 };

const saveMarkup = () =>
	createCalculation('markup-calculations', createRequest({ name: 'Plan', formData: markup }));

const storeRecords = (model: string, count: number, userId = USER_ID) => {
	memory.records[model] = Array.from({ length: count }, () => ({
		id: (++memory.lastId).toString(16).padStart(24, '0'),
		userId,
		name: 'Stored',
		formData: {},
		createdAt: new Date(memory.now++),
	}));

	return memory.records[model].map(({ id }) => id);
};

const getStatuses = (responses: Response[]) => responses.map(({ status }) => status).sort();

beforeEach(() => {
	Object.assign(memory, {
		records: {},
		lastId: 0,
		now: 0,
		msBetweenRecords: 1,
		simultaneousCounts: 1,
		waitingCounts: [],
		insertAfter: undefined,
	});
	signIn({ id: USER_ID, plan: 'free' });
});

describe('the free limit', () => {
	it.each([
		{ stored: 2, requests: 1, statuses: [200], left: 3 },
		{ stored: 3, requests: 1, statuses: [400], left: 3 },
		{ stored: 1, requests: 2, statuses: [200, 200], left: 3 },
		{ stored: 2, requests: 2, statuses: [200, 400], left: 3 },
		{ stored: 0, requests: 5, statuses: [200, 200, 200, 400, 400], left: 3 },
	])(
		'$stored saved, $requests at once: $statuses',
		async ({ stored, requests, statuses, left }) => {
			const storedIds = storeRecords('markupCalculation', stored);

			memory.simultaneousCounts = requests;

			const responses = await Promise.all(Array.from({ length: requests }, saveMarkup));

			expect(getStatuses(responses)).toEqual(statuses);
			expect(memory.records.markupCalculation).toHaveLength(left);
			expect(memory.records.markupCalculation.map(({ id }) => id)).toEqual(
				expect.arrayContaining(storedIds)
			);
		}
	);

	it('keeps one of two records of the same millisecond', async () => {
		storeRecords('markupCalculation', 2);
		memory.simultaneousCounts = 2;
		memory.msBetweenRecords = 0;

		const responses = await Promise.all([saveMarkup(), saveMarkup()]);

		expect(getStatuses(responses)).toEqual([200, 400]);
		expect(memory.records.markupCalculation).toHaveLength(3);
	});

	it('refuses a record that has the earlier time but arrives last', async () => {
		let insert = () => {};

		storeRecords('markupCalculation', 2);
		memory.insertAfter = new Promise((resolve) => {
			insert = resolve;
		});

		const late = saveMarkup();
		await vi.waitFor(() => expect(memory.insertAfter).toBeUndefined());
		const other = await saveMarkup();
		insert();

		expect(other.status).toBe(200);
		expect((await late).status).toBe(400);
		expect(memory.records.markupCalculation.map(({ id }) => id)).toContain(
			(await other.json()).id
		);
		expect(memory.records.markupCalculation).toHaveLength(3);
	});

	it('never deletes older records, also when there are more than the limit', async () => {
		const ids = storeRecords('markupCalculation', 8);

		const response = await saveMarkup();

		expect(response.status).toBe(400);
		expect(await response.json()).toEqual({ error: LIMIT_MESSAGE });
		expect(memory.records.markupCalculation.map(({ id }) => id)).toEqual(ids);
		// Nothing was written either: the count before saving is enough here.
		expect(memory.lastId).toBe(8);
	});

	it.each([
		{ plan: 'premium', status: 200 },
		{ plan: 'free', status: 400 },
		{ plan: 'PREMIUM', status: 400 },
		{ plan: undefined, status: 400 },
	])('answers $status for the 4th save with the plan $plan', async ({ plan, status }) => {
		storeRecords('markupCalculation', 3);
		signIn({ id: USER_ID, plan });

		expect((await saveMarkup()).status).toBe(status);
		expect(memory.records.markupCalculation).toHaveLength(status === 200 ? 4 : 3);
	});

	it('counts per user and calculator', async () => {
		storeRecords('markupCalculation', 3, OTHER_USER_ID);
		storeRecords('crosswindCalculation', 3);

		expect((await saveMarkup()).status).toBe(200);
	});
});

describe('who and what is served', () => {
	it.each(calculators)('$id lists only its own calculations', async ({ id }) => {
		// Past the schemas, so that every new calculator is covered without test values.
		for (const calculator of calculators) {
			await getCalculationEntry(getCalculationsQueryKey(calculator.id))?.store.create(
				USER_ID,
				{ name: calculator.id, formData: {} }
			);
		}

		const response = await listCalculations(getCalculationsQueryKey(id));

		expect(response.status).toBe(200);
		expect((await response.json()).map(({ name }: { name: string }) => name)).toEqual([id]);
	});

	it.each([undefined, '', 'user1', 'a'.repeat(25)])(
		'answers 401 for the user id %j and stores nothing',
		async (id) => {
			signIn({ id, plan: 'premium' });

			expect((await listCalculations('markup-calculations')).status).toBe(401);
			expect((await saveMarkup()).status).toBe(401);
			expect(memory.records).toEqual({});
		}
	);

	it.each(['foo', 'crosswind', 'crosswind-calculator', 'constructor', '__proto__', ''])(
		'answers 404 without a body for the collection %j, also signed out',
		async (collection) => {
			vi.mocked(getAuthSession).mockResolvedValue(null);

			const id = 'c'.repeat(24);
			const responses = await Promise.all([
				listCalculations(collection),
				createCalculation(collection, createRequest({})),
				updateCalculation(collection, id, createRequest({})),
				deleteCalculation(collection, id),
			]);

			expect(getStatuses(responses)).toEqual([404, 404, 404, 404]);
			expect(await responses[0].text()).toBe('');
		}
	);

	it('gives the same 404 for a malformed, a missing and a foreign id', async () => {
		const [foreignId] = storeRecords('markupCalculation', 1, OTHER_USER_ID);

		for (const id of ['1', 'c'.repeat(24), foreignId]) {
			const responses = await Promise.all([
				updateCalculation('markup-calculations', id, createRequest({ name: 'Mine now' })),
				deleteCalculation('markup-calculations', id),
			]);

			expect(getStatuses(responses)).toEqual([404, 404]);
			expect(await Promise.all(responses.map((r) => r.text()))).toEqual(['', '']);
		}

		expect(memory.records.markupCalculation).toMatchObject([
			{ id: foreignId, userId: OTHER_USER_ID, name: 'Stored' },
		]);
	});

	it('answers 400 or 413 for a body it cannot use', async () => {
		const [id] = storeRecords('markupCalculation', 1);
		const tooLarge = JSON.stringify({ name: 'ä'.repeat(33_000), formData: markup });

		for (const [body, status] of [
			['{', 400],
			['[]', 400],
			[tooLarge, 413],
		] as const) {
			const responses = await Promise.all([
				createCalculation('markup-calculations', createRequest(body)),
				updateCalculation('markup-calculations', id, createRequest(body)),
			]);

			expect(getStatuses(responses)).toEqual([status, status]);
			expect(await responses[0].json()).toEqual({ error: 'Invalid request body' });
		}

		expect(memory.records.markupCalculation).toMatchObject([{ id, name: 'Stored' }]);
	});
});

describe('what is stored', () => {
	it('takes the user from the session and the values from the schema', async () => {
		const response = await createCalculation(
			'crosswind-calculations',
			createRequest({
				userId: OTHER_USER_ID,
				name: '  Runway 27  ',
				formData: { ...crosswind, windSpeed: '20', gustSpeed: '', userId: OTHER_USER_ID },
			})
		);
		const [record] = memory.records.crosswindCalculation;

		expect(response.status).toBe(200);
		expect(record).toMatchObject({ userId: USER_ID, name: 'Runway 27' });
		expect(record.formData).toStrictEqual(crosswind);
	});

	it('never stores row ids or the hidden field of a row', async () => {
		const station = {
			rowId: 'row-1',
			name: 'Fuel',
			type: 'fuel',
			weight: 5,
			fuel: 100,
			arm: 2,
		};
		const formData = { stations: [station], fuelType: 'avgas', maxTakeoffWeight: null };
		const stored = {
			stations: [{ name: 'Fuel', type: 'fuel', fuel: 100, arm: 2 }],
			fuelType: 'avgas',
		};

		const response = await createCalculation(
			'weight-and-balance-calculations',
			createRequest({ name: 'Trip', formData })
		);
		const [record] = memory.records.weightAndBalanceCalculation;

		expect(response.status).toBe(200);
		expect(record.formData).toStrictEqual(stored);

		record.formData = {};
		await updateCalculation(
			'weight-and-balance-calculations',
			record.id,
			createRequest({ formData })
		);

		expect(record.formData).toStrictEqual(stored);
	});

	it('changes only what an update contains', async () => {
		const [id] = storeRecords('crosswindCalculation', 1);
		const [record] = memory.records.crosswindCalculation;
		const update = (body: unknown) =>
			updateCalculation('crosswind-calculations', id, createRequest(body));

		await update({ formData: { ...crosswind, gustSpeed: 30 } });
		expect(record).toMatchObject({
			name: 'Stored',
			formData: { ...crosswind, gustSpeed: 30 },
		});

		await update({ name: 'New name' });
		expect(record).toMatchObject({
			name: 'New name',
			formData: { ...crosswind, gustSpeed: 30 },
		});

		// A cleared optional value is removed.
		await update({ formData: { ...crosswind, gustSpeed: null } });
		expect(record.formData).toStrictEqual(crosswind);

		const response = await update({});
		expect(response.status).toBe(200);
		expect(record).toMatchObject({ name: 'New name', formData: crosswind });
	});

	it('changes nothing when a part of an update is invalid', async () => {
		const [id] = storeRecords('markupCalculation', 1);

		for (const body of [
			{ name: 'New name', formData: { cost: -1, salesPrice: 2 } },
			{ name: '', formData: markup },
			{ name: null },
			{ formData: null },
		]) {
			const response = await updateCalculation(
				'markup-calculations',
				id,
				createRequest(body)
			);

			expect(response.status).toBe(400);
		}

		expect(memory.records.markupCalculation).toMatchObject([{ name: 'Stored', formData: {} }]);
	});

	it('deletes the record and returns it', async () => {
		const [first, second] = storeRecords('markupCalculation', 2);

		const response = await deleteCalculation('markup-calculations', first);

		expect(response.status).toBe(200);
		expect(await response.json()).toMatchObject({ id: first });
		expect(memory.records.markupCalculation.map(({ id }) => id)).toEqual([second]);
	});
});

describe('consent to health-related values', () => {
	const heartRateZones = { age: 40, restingHeartRate: 60 };
	const consentRequired = {
		error: 'Your consent is needed to save this.',
		code: 'consentRequired',
		kind: 'body',
	};
	const consent = { kind: 'body', textVersion: CONSENT_TEXT_VERSION, withdrawnAt: null };

	const storeConsent = (fields: Fields = {}) => {
		memory.records.consent = [
			{ id: 'consent', createdAt: new Date(0), userId: USER_ID, ...consent, ...fields },
		];
	};
	const save = (formData: unknown = heartRateZones) =>
		createCalculation('heart-rate-zones-calculations', createRequest({ name: 'Me', formData }));
	const update = (id: string, body: unknown) =>
		updateCalculation('heart-rate-zones-calculations', id, createRequest(body));

	it.each([
		['no consent', () => {}],
		[
			'a consent to an older text',
			() => storeConsent({ textVersion: CONSENT_TEXT_VERSION - 1 }),
		],
		['a withdrawn consent', () => storeConsent({ withdrawnAt: new Date() })],
		['the consent of another user', () => storeConsent({ userId: OTHER_USER_ID })],
		['a consent of another kind', () => storeConsent({ kind: 'training' })],
	])('answers 403 with %s and stores nothing', async (_, prepare) => {
		prepare();

		const response = await save();

		expect(response.status).toBe(403);
		expect(await response.json()).toEqual(consentRequired);
		expect(memory.lastId).toBe(0);
	});

	it('saves and changes with a consent', async () => {
		storeConsent();

		const response = await save();
		const { id } = await response.json();

		expect(response.status).toBe(200);
		expect((await update(id, { formData: { age: 41 } })).status).toBe(200);
		expect(memory.records.heartRateZonesCalculation).toMatchObject([{ formData: { age: 41 } }]);
	});

	it('asks for calories burned too', async () => {
		const formData = { activity: 'runningSlow', bodyWeight: 70, duration: 30 };
		const response = await createCalculation(
			'calories-burned-calculations',
			createRequest({ name: 'Run', formData })
		);

		expect(response.status).toBe(403);
	});

	it('asks only after the values and the limit are checked', async () => {
		expect((await save({ age: 1 })).status).toBe(400);

		storeRecords('heartRateZonesCalculation', 3);
		const response = await save();

		expect(response.status).toBe(400);
		expect(await response.json()).toEqual({ error: LIMIT_MESSAGE });
	});

	it('needs none to list, rename and delete, but to change the values', async () => {
		const [id] = storeRecords('heartRateZonesCalculation', 1);

		const refused = await update(id, { name: 'New name', formData: heartRateZones });
		expect(refused.status).toBe(403);
		expect(await refused.json()).toEqual(consentRequired);
		expect(memory.records.heartRateZonesCalculation).toMatchObject([
			{ name: 'Stored', formData: {} },
		]);

		expect((await update(id, { name: 'New name' })).status).toBe(200);
		expect((await listCalculations('heart-rate-zones-calculations')).status).toBe(200);
		expect((await deleteCalculation('heart-rate-zones-calculations', id)).status).toBe(200);
		expect(memory.records.heartRateZonesCalculation).toEqual([]);
	});

	it('never asks for other calculators', async () => {
		const response = await createCalculation(
			'crosswind-calculations',
			createRequest({ name: 'Runway 27', formData: crosswind })
		);

		expect(response.status).toBe(200);
	});
});
