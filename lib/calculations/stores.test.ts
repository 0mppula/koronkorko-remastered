import { beforeEach, describe, expect, it, vi } from 'vitest';

import db from '@/lib/db';
import {
	CalculationDelegate,
	createModelStore,
	createSharedStore,
	toStoredFormData,
} from './stores';

vi.mock('@/lib/db', () => ({
	default: {
		calculation: {
			count: vi.fn(),
			findMany: vi.fn(),
			create: vi.fn(),
			update: vi.fn(),
			delete: vi.fn(),
			deleteMany: vi.fn(),
			findRaw: vi.fn(),
		},
	},
}));

const USER_ID = 'a'.repeat(24);
const ID = 'b'.repeat(24);

describe('toStoredFormData', () => {
	it('leaves out null and undefined, but no other empty value', () => {
		expect(
			toStoredFormData({ price: 1, fee: null, tax: undefined, count: 0, name: '', on: false })
		).toStrictEqual({ price: 1, count: 0, name: '', on: false });
	});

	it('leaves out empty values and row ids inside rows', () => {
		expect(
			toStoredFormData({
				rowId: 'row-9',
				stations: [
					{ rowId: 'row-1', name: 'Pilot', weight: 80, fuel: null, arm: 0 },
					{ rowId: 'row-2', name: 'Fuel', weight: null, fuel: 100, arm: -5 },
				],
			})
		).toStrictEqual({
			stations: [
				{ name: 'Pilot', weight: 80, arm: 0 },
				{ name: 'Fuel', fuel: 100, arm: -5 },
			],
		});
	});

	it('keeps lists of plain values and does not change what it is given', () => {
		const formData = { percentages: [90, 0, 80], note: null };

		expect(toStoredFormData(formData)).toStrictEqual({ percentages: [90, 0, 80] });
		expect(formData).toStrictEqual({ percentages: [90, 0, 80], note: null });
	});

	it('returns undefined when there is no form data', () => {
		expect(toStoredFormData(undefined)).toBeUndefined();
	});
});

describe('createModelStore', () => {
	const delegate = {
		count: vi.fn(),
		findMany: vi.fn(),
		create: vi.fn(),
		update: vi.fn(),
		delete: vi.fn(),
		deleteMany: vi.fn(),
		findRaw: vi.fn(),
	};
	const store = createModelStore(
		delegate as CalculationDelegate<{ price: number; fee?: number | null }>
	);

	beforeEach(() => {
		vi.resetAllMocks();
	});

	it('counts and lists only the records of the user', async () => {
		await store.count(USER_ID);
		await store.findMany(USER_ID);

		expect(delegate.count).toHaveBeenCalledWith({ where: { userId: USER_ID } });
		expect(delegate.findMany).toHaveBeenCalledWith({ where: { userId: USER_ID } });
	});

	it('finds the oldest ids by createdAt and then id', async () => {
		delegate.findMany.mockResolvedValue([{ id: 'first' }, { id: 'second' }]);

		expect(await store.findOldestIds(USER_ID, 2)).toEqual(['first', 'second']);
		expect(delegate.findMany).toHaveBeenCalledWith({
			where: { userId: USER_ID },
			select: { id: true },
			orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
			take: 2,
		});
	});

	it('creates a record for the user without empty values', async () => {
		await store.create(USER_ID, { name: 'Plan', formData: { price: 1, fee: null } });

		expect(delegate.create.mock.calls).toStrictEqual([
			[{ data: { userId: USER_ID, name: 'Plan', formData: { price: 1 } } }],
		]);
	});

	it('updates and removes only a record of the user', async () => {
		await store.update(USER_ID, ID, { formData: { price: 2, fee: null } });
		await store.remove(USER_ID, ID);

		expect(delegate.update.mock.calls).toStrictEqual([
			[
				{
					where: { id: ID, userId: USER_ID },
					data: { name: undefined, formData: { price: 2 } },
				},
			],
		]);
		expect(delegate.delete).toHaveBeenCalledWith({ where: { id: ID, userId: USER_ID } });
	});

	it('leaves the form data alone when only the name changes', async () => {
		await store.update(USER_ID, ID, { name: 'New name' });

		expect(delegate.update.mock.calls[0][0].data).toStrictEqual({
			name: 'New name',
			formData: undefined,
		});
	});

	it('removes all records of the user, and of nobody else', async () => {
		await store.removeAll(USER_ID);

		expect(delegate.deleteMany.mock.calls).toStrictEqual([[{ where: { userId: USER_ID } }]]);
	});

	it('returns the records as they are stored when Prisma can read them', async () => {
		delegate.findMany.mockResolvedValue([{ id: ID }]);

		expect(await store.findAllAsStored(USER_ID)).toEqual([{ id: ID }]);
		expect(delegate.findMany.mock.calls).toStrictEqual([[{ where: { userId: USER_ID } }]]);
		expect(delegate.findRaw).not.toHaveBeenCalled();
	});

	it("asks MongoDB directly when Prisma can't read one of them", async () => {
		delegate.findMany.mockRejectedValue(new Error('Missing a required value'));
		delegate.findRaw.mockResolvedValue([{ _id: { $oid: ID } }]);

		expect(await store.findAllAsStored(USER_ID)).toEqual([{ _id: { $oid: ID } }]);
		expect(delegate.findRaw.mock.calls).toStrictEqual([
			[{ filter: { userId: { $oid: USER_ID } } }],
		]);
	});
});

describe('createSharedStore', () => {
	const delegate = vi.mocked(db.calculation);
	const store = createSharedStore<{ price: number; fee?: number | null }>('markup');

	beforeEach(() => {
		vi.resetAllMocks();
	});

	it('counts and lists only the records of the user in this calculator', async () => {
		await store.count(USER_ID);
		await store.findMany(USER_ID);

		const where = { userId: USER_ID, calculator: 'markup' };

		expect(delegate.count.mock.calls).toStrictEqual([[{ where }]]);
		expect(delegate.findMany.mock.calls).toStrictEqual([[{ where }]]);
	});

	it('finds the oldest ids of this calculator by createdAt and then id', async () => {
		delegate.findMany.mockResolvedValue([{ id: 'first' }, { id: 'second' }] as Awaited<
			ReturnType<typeof db.calculation.findMany>
		>);

		expect(await store.findOldestIds(USER_ID, 2)).toEqual(['first', 'second']);
		expect(delegate.findMany.mock.calls).toStrictEqual([
			[
				{
					where: { userId: USER_ID, calculator: 'markup' },
					select: { id: true },
					orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
					take: 2,
				},
			],
		]);
	});

	it('creates a record of this calculator without empty values', async () => {
		await store.create(USER_ID, { name: 'Plan', formData: { price: 1, fee: null } });

		expect(delegate.create.mock.calls).toStrictEqual([
			[
				{
					data: {
						userId: USER_ID,
						calculator: 'markup',
						name: 'Plan',
						formData: { price: 1 },
					},
				},
			],
		]);
	});

	it('updates and removes only a record of the user in this calculator', async () => {
		await store.update(USER_ID, ID, { formData: { price: 2, fee: null } });
		await store.remove(USER_ID, ID);

		const where = { id: ID, userId: USER_ID, calculator: 'markup' };

		expect(delegate.update.mock.calls).toStrictEqual([
			[{ where, data: { name: undefined, formData: { price: 2 } } }],
		]);
		expect(delegate.delete.mock.calls).toStrictEqual([[{ where }]]);
	});

	it('removes and downloads only the records of the user in this calculator', async () => {
		delegate.findMany.mockRejectedValue(new Error('Missing a required value'));

		await store.removeAll(USER_ID);
		await store.findAllAsStored(USER_ID);

		const where = { userId: USER_ID, calculator: 'markup' };

		expect(delegate.deleteMany.mock.calls).toStrictEqual([[{ where }]]);
		expect(delegate.findMany.mock.calls).toStrictEqual([[{ where }]]);
		expect(delegate.findRaw.mock.calls).toStrictEqual([
			[{ filter: { userId: { $oid: USER_ID }, calculator: 'markup' } }],
		]);
	});
});
