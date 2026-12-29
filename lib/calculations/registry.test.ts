import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { getCalculationsQueryKey } from '@/constants/api';
import { calculators } from '@/constants/calculators';
import db from '@/lib/db';
import { createCrosswindFormDataSchema, createMarkupFormDataSchema } from '@/schemas';
import {
	calculationEntries,
	getCalculationEntry,
	modelEntry,
	parseInBaseUnits,
	parseWith,
	sharedEntry,
} from './registry';

// Every model lists its own name and the calculator it was asked for.
vi.mock('@/lib/db', () => ({
	default: new Proxy(
		{},
		{
			get: (_, model) => ({
				findMany: async ({ where }: { where: { calculator?: string } }) => [
					{ model, calculator: where.calculator },
				],
			}),
		}
	),
}));

describe('getCalculationEntry', () => {
	it.each(calculators)('finds $id, which is saved under its own name', async ({ id }) => {
		const entry = getCalculationEntry(getCalculationsQueryKey(id));

		// In a model of its own, or in the shared collection.
		expect([
			{ model: `${id}Calculation`, calculator: undefined },
			{ model: 'calculation', calculator: id },
		]).toContainEqual((await entry?.store.findMany('a'.repeat(24)))?.[0]);
	});

	it.each([
		'foo',
		'crosswind',
		'crosswind-calculator',
		'Crosswind-calculations',
		'constructor',
		'__proto__',
		'',
	])('finds nothing for %j', (collection) => {
		expect(getCalculationEntry(collection)).toBeUndefined();
	});
});

describe('calculationEntries', () => {
	it('has every calculator once', () => {
		expect(calculationEntries.map(({ id }) => id)).toEqual(calculators.map(({ id }) => id));
	});

	// Add a calculator with health-related values here and in the registry.
	it('needs consent for health-related values only', () => {
		const withConsent = calculationEntries.filter(({ consent }) => consent);

		expect(withConsent.map(({ id, consent }) => [id, consent])).toEqual([
			['heartRateZones', 'body'],
			['caloriesBurned', 'body'],
		]);
	});
});

describe('modelEntry', () => {
	// `npm run typecheck` fails when one of these stops being a type error.
	it('accepts only a schema that fits the model', () => {
		modelEntry(db.crosswindCalculation, parseInBaseUnits(createCrosswindFormDataSchema));
		// @ts-expect-error the schema has other fields than the model
		modelEntry(db.markupCalculation, parseInBaseUnits(createCrosswindFormDataSchema));
		// @ts-expect-error the schema needs units
		modelEntry(db.crosswindCalculation, parseWith(createCrosswindFormDataSchema));
		// @ts-expect-error the schema takes no units
		modelEntry(db.markupCalculation, parseInBaseUnits(createMarkupFormDataSchema));
	});
});

describe('sharedEntry', () => {
	it('saves in the shared collection, under the name of the calculator', async () => {
		const parseFormData = parseWith(createMarkupFormDataSchema);
		const entry = sharedEntry('markup', parseFormData);

		expect(entry.parseFormData).toBe(parseFormData);
		expect(entry.consent).toBeUndefined();
		expect(sharedEntry('markup', parseFormData, { consent: 'body' }).consent).toBe('body');
		expect(await entry.store.findMany('a'.repeat(24))).toEqual([
			{ model: 'calculation', calculator: 'markup' },
		]);
	});

	// `npm run typecheck` fails when one of these stops being a type error.
	it('accepts only a calculator of the list and values that the schema checks', () => {
		// @ts-expect-error not in the list
		sharedEntry('unknown', parseWith(createMarkupFormDataSchema));

		const createUncheckedSchema = () => z.object({ cost: z.unknown() });
		// @ts-expect-error cost could be anything
		sharedEntry('markup', parseWith(createUncheckedSchema));
	});
});
