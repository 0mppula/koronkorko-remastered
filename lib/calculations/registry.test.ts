import { describe, expect, it, vi } from 'vitest';

import { getCalculationsQueryKey } from '@/constants/api';
import { calculators } from '@/constants/calculators';
import db from '@/lib/db';
import { createCrosswindFormDataSchema, createMarkupFormDataSchema } from '@/schemas';
import { getCalculationEntry, modelEntry, parseInBaseUnits, parseWith } from './registry';

// Every model lists its own name.
vi.mock('@/lib/db', () => ({
	default: new Proxy({}, { get: (_, model) => ({ findMany: async () => [{ name: model }] }) }),
}));

describe('getCalculationEntry', () => {
	it.each(calculators)('finds $id, which is saved in the model of that name', async ({ id }) => {
		const entry = getCalculationEntry(getCalculationsQueryKey(id));

		expect(await entry?.store.findMany('a'.repeat(24))).toEqual([{ name: `${id}Calculation` }]);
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
