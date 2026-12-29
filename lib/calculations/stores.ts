import type { CalculatorId } from '@/constants/calculators';
import db from '@/lib/db';
import { isRecord, ROW_ID_FIELD } from '@/lib/units';
import type { SavedCalculation } from '@/types/calculations';
import type { Prisma } from '@prisma/client';

// Where one calculator's calculations are saved. Every call is limited to one user.
// Written as methods, which TypeScript compares loosely, so that the registry can hold stores
// for different form data. modelEntry is what checks that a schema fits its store.
export interface CalculationStore<TFormData = unknown> {
	count(userId: string): Promise<number>;
	findMany(userId: string): Promise<SavedCalculation[]>;
	// By createdAt and then id, as fitsWithinLimit needs them.
	findOldestIds(userId: string, limit: number): Promise<string[]>;
	create(userId: string, data: { name: string; formData: TFormData }): Promise<SavedCalculation>;
	// Leaves out what isn't given; formData replaces the old one completely.
	update(
		userId: string,
		id: string,
		data: { name?: string; formData?: TFormData }
	): Promise<SavedCalculation>;
	remove(userId: string, id: string): Promise<SavedCalculation>;
}

// The calls a store makes on a Prisma model. A union of the models' delegates can't be called, so
// this is a type that each of them fits. Its members have to stay properties with a function type:
// as methods they would also accept a schema that doesn't fit the model.
export interface CalculationDelegate<TFormData, TScope = unknown> {
	count: (args: { where: TScope & { userId: string } }) => Promise<number>;
	findMany: ((args: { where: TScope & { userId: string } }) => Promise<SavedCalculation[]>) &
		((args: {
			where: TScope & { userId: string };
			select: { id: true };
			orderBy: [{ createdAt: 'asc' }, { id: 'asc' }];
			take: number;
		}) => Promise<{ id: string }[]>);
	create: (args: {
		data: TScope & { userId: string; name: string; formData: TFormData };
	}) => Promise<SavedCalculation>;
	update: (args: {
		where: TScope & { id: string; userId: string };
		data: { name?: string; formData?: TFormData };
	}) => Promise<SavedCalculation>;
	delete: (args: { where: TScope & { id: string; userId: string } }) => Promise<SavedCalculation>;
}

// Leaves out empty optional values and the form-only row ids. A model of its own reads what is
// left out as null; in the shared collection it is missing, and withMissingInputs fills it in.
export const toStoredFormData = <T>(formData: T): T => {
	if (Array.isArray(formData)) return formData.map((row) => toStoredFormData(row)) as T;
	if (!isRecord(formData)) return formData;

	return Object.fromEntries(
		Object.entries(formData)
			.filter(([field, value]) => field !== ROW_ID_FIELD && value != null)
			.map(([field, value]) => [field, toStoredFormData(value)])
	) as T;
};

// scope is part of every query and of every new record.
const createStore = <TFormData, TScope extends object>(
	delegate: CalculationDelegate<TFormData, TScope>,
	scope: TScope
): CalculationStore<TFormData> => ({
	count: (userId) => delegate.count({ where: { ...scope, userId } }),
	findMany: (userId) => delegate.findMany({ where: { ...scope, userId } }),
	// Only the ids: Prisma can't read a whole record that lacks a required field.
	findOldestIds: async (userId, limit) => {
		const records = await delegate.findMany({
			where: { ...scope, userId },
			select: { id: true },
			orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
			take: limit,
		});

		return records.map(({ id }) => id);
	},
	create: (userId, { name, formData }) =>
		delegate.create({
			data: { ...scope, userId, name, formData: toStoredFormData(formData) },
		}),
	update: (userId, id, { name, formData }) =>
		delegate.update({
			where: { ...scope, id, userId },
			data: { name, formData: toStoredFormData(formData) },
		}),
	remove: (userId, id) => delegate.delete({ where: { ...scope, id, userId } }),
});

// For a calculator with a Prisma model of its own.
export const createModelStore = <TFormData>(
	delegate: CalculationDelegate<TFormData>
): CalculationStore<TFormData> => createStore(delegate, {});

// For the calculators that share one collection, told apart by the calculator's id.
export const createSharedStore = <TFormData extends Prisma.InputJsonObject>(
	calculator: CalculatorId
): CalculationStore<TFormData> =>
	createStore<TFormData, { calculator: CalculatorId }>(db.calculation, { calculator });
