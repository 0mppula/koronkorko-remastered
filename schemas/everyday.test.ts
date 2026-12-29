import { describe, expect, it } from 'vitest';

import { percentageKinds } from '@/constants/data';
import * as schemas from '@/schemas/everyday';
import { issueFields, issueMessages, itRejectsMissingFields, t } from './testHelpers';

const percentageFormDataSchema = schemas.createPercentageFormDataSchema(t);

// Limits are shown in the locale of the browser.
const formatLimit = (value: number) => new Intl.NumberFormat().format(value);

describe('percentageFormDataSchema', () => {
	const schema = percentageFormDataSchema;
	const empty = { percentage: null, part: null, total: null, from: null, to: null };
	const inputs = {
		percentOf: { percentage: 15, total: 80 },
		percentageShare: { part: 12, total: 80 },
		percentageChange: { from: 80, to: 92 },
		applyChange: { from: 80, percentage: 15 },
		beforeChange: { to: 92, percentage: 15 },
	};

	describe.each(percentageKinds)('$value', ({ value: kind, fields }) => {
		const base = { kind, ...inputs[kind] };

		it('accepts valid input and stores the other fields as null', () => {
			expect(schema.parse(base)).toEqual({ ...empty, ...base });
		});

		itRejectsMissingFields(schema, base);

		it('coerces text to numbers', () => {
			const text = Object.fromEntries(
				Object.entries(inputs[kind]).map(([field, value]) => [field, String(value)])
			);

			expect(schema.parse({ kind, ...text })).toEqual({ ...empty, ...base });
		});

		it.each(['', null, undefined])('requires both numbers, never reading %j as 0', (value) => {
			const [first, second] = fields;
			const result = schema.safeParse({
				...base,
				[first.name]: value,
				[second.name]: value,
			});

			expect(issueFields(result)).toEqual([first.name, second.name]);
			expect(issueMessages(result)).toEqual(
				fields.map(({ label }) => `${t(`percentage.fields.${label}`)} is required`)
			);
		});

		it('ignores nonsense in the hidden fields', () => {
			const hidden = { percentage: 'abc', part: {}, total: 1e99, from: NaN, to: [] };

			expect(schema.parse({ ...hidden, ...base })).toEqual({ ...empty, ...base });
		});

		it('rejects text that is not a number', () => {
			const [{ name, label }] = fields;
			const result = schema.safeParse({ ...base, [name]: 'abc' });

			expect(issueFields(result)).toEqual([name]);
			expect(issueMessages(result)).toEqual([
				`${t(`percentage.fields.${label}`)} has to be a number`,
			]);
		});
	});

	it('accepts negative numbers and percentages', () => {
		expect(schema.safeParse({ kind: 'percentOf', percentage: -15, total: -80 }).success).toBe(
			true
		);
		expect(schema.safeParse({ kind: 'percentageChange', from: -80, to: -60 }).success).toBe(
			true
		);
	});

	it.each(['unknown', '', null, undefined])('rejects the question %j', (kind) => {
		const result = schema.safeParse({ kind, percentage: 15, total: 80 });

		expect(issueFields(result)).toEqual(['kind']);
		expect(issueMessages(result)).toEqual(['Choose one of the listed questions']);
	});

	it('names the number as the question does', () => {
		expect(issueMessages(schema.safeParse({ kind: 'applyChange' }))).toEqual([
			'Number before the change is required',
			'Change in percent is required',
		]);
	});

	describe('limits', () => {
		it.each([
			['max', 1e12, 1e12 + 1, 'greater', 1e12],
			['min', -1e12, -1e12 - 1, 'lower', -1e12],
		])('checks the %s of a number', (_, limit, beyond, word, shown) => {
			const base = { kind: 'percentageShare', part: 12, total: 80 };

			expect(schema.safeParse({ ...base, part: limit }).success).toBe(true);

			const result = schema.safeParse({ ...base, part: beyond });

			expect(issueFields(result)).toEqual(['part']);
			expect(issueMessages(result)).toEqual([
				`Part cannot be ${word} than ${formatLimit(shown)}`,
			]);
		});

		it.each([
			['max', 1e6, 1e6 + 0.01, 'greater', 1e6],
			['min', -1e6, -1e6 - 0.01, 'lower', -1e6],
		])('checks the %s of a percentage', (_, limit, beyond, word, shown) => {
			const base = { kind: 'percentOf', percentage: 15, total: 80 };

			expect(schema.safeParse({ ...base, percentage: limit }).success).toBe(true);

			const result = schema.safeParse({ ...base, percentage: beyond });

			expect(issueFields(result)).toEqual(['percentage']);
			expect(issueMessages(result)).toEqual([
				`Percentage cannot be ${word} than ${formatLimit(shown)}%`,
			]);
		});
	});

	describe('questions without an answer', () => {
		it.each([
			[
				{ kind: 'percentageShare', part: 12, total: 0 },
				'total',
				"A percentage of zero can't be calculated",
			],
			[
				{ kind: 'percentageChange', from: 0, to: 92 },
				'from',
				'A change from zero has no percentage',
			],
			[
				{ kind: 'beforeChange', to: 92, percentage: -100 },
				'percentage',
				"After a change of −100% nothing is left, so the number before can't be calculated",
			],
		])('rejects %j', (input, field, message) => {
			const result = schema.safeParse(input);

			expect(issueFields(result)).toEqual([field]);
			expect(issueMessages(result)).toEqual([message]);
		});

		it('accepts the same values where they have an answer', () => {
			for (const input of [
				{ kind: 'percentOf', percentage: 15, total: 0 },
				{ kind: 'percentageShare', part: 0, total: 80 },
				{ kind: 'percentageChange', from: 80, to: 0 },
				{ kind: 'applyChange', from: 0, percentage: -100 },
			]) {
				expect(schema.safeParse(input).success).toBe(true);
			}
		});
	});

	// Exact results: 10^15, or just beyond it (Python fractions).
	describe('a result beyond 10^15', () => {
		it.each([
			[{ kind: 'percentOf', percentage: 100000 }, 'total', 1e12, null],
			[{ kind: 'percentOf', percentage: 100001 }, 'total', null, 1e12],
			[{ kind: 'percentOf', percentage: -100001 }, 'total', null, 1e12],
			[{ kind: 'percentageShare', part: 1e12 }, 'total', 0.1, 0.09],
			[{ kind: 'percentageShare', part: 1e12 }, 'total', -0.1, -1e-300],
			[{ kind: 'percentageChange', from: 0.09 }, 'to', 1, 1e12],
			[{ kind: 'applyChange', from: 1e12 }, 'percentage', 99900, 99901],
			[{ kind: 'beforeChange', to: 1e12 }, 'percentage', -99.9, -99.91],
		])('is rejected on the second field: %j', (input, field, within, beyond) => {
			if (within !== null) {
				expect(schema.safeParse({ ...input, [field]: within }).success).toBe(true);
			}

			if (beyond !== null) {
				const result = schema.safeParse({ ...input, [field]: beyond });

				expect(issueFields(result)).toEqual([field]);
				expect(issueMessages(result)).toEqual(['The result is too large']);
			}
		});
	});
});
