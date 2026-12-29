import { describe, expect, it } from 'vitest';

import { percentageKinds } from '@/constants/data';
import { calculatePercentage, getPercentageFields } from '@/lib/calculatorFns/everyday';
import { IPercentageFormData, PercentageKind } from '@/types/calculations';

const empty = { percentage: null, part: null, total: null, from: null, to: null };

// The two numbers in the order the question asks for them.
const calculate = (kind: PercentageKind, first: number, second: number) => {
	const [firstField, secondField] = getPercentageFields(kind);

	return calculatePercentage({
		kind,
		...empty,
		[firstField.name]: first,
		[secondField.name]: second,
	});
};

// Expected values: exact fractions (Python fractions), checked with the inverse question.
describe('calculatePercentage', () => {
	it.each([
		['percentOf', 15, 80, 12, null],
		['percentageShare', 12, 80, 15, null],
		['percentageChange', 80, 92, 15, 12],
		['percentageChange', -80, -60, 25, 20],
		['percentageChange', -60, -80, -100 / 3, -20],
		['percentageChange', -50, 25, 150, 75],
		['percentageChange', 80, 0, -100, -80],
		['percentageChange', 4, 5, 25, 1],
		['applyChange', 80, 15, 92, 12],
		['applyChange', 80, -100, 0, -80],
		['applyChange', 80, -150, -40, -120],
		['applyChange', -80, 25, -100, -20],
		['beforeChange', 92, 15, 80, 12],
		['beforeChange', 0, 20, 0, 0],
		['beforeChange', -40, -150, 80, -120],
		['beforeChange', 100, 0.5, 20000 / 201, 100 / 201],
	] as const)('%s with %d and %d gives %d', (kind, first, second, result, difference) => {
		const report = calculate(kind, first, second);

		expect(report.kind).toBe(kind);
		expect(report.result).toBeCloseTo(result, 10);

		if (difference === null) {
			expect(report.difference).toBeNull();
		} else {
			expect(report.difference).toBeCloseTo(difference, 10);
		}
	});

	it('gives whole results without rounding noise', () => {
		expect(calculate('applyChange', 80, 15).result).toBe(92);
		expect(calculate('beforeChange', 92, 15).result).toBe(80);
		expect(calculate('percentageShare', 7, 25).result).toBe(28);
	});

	it('does not get back to the start with the opposite change', () => {
		const raised = calculate('applyChange', 100, 20).result;

		expect(raised).toBe(120);
		expect(calculate('applyChange', raised, -20).result).toBe(96);
	});

	// Independent check: the opposite question gives back the first number.
	it.each([
		[80, 15],
		[80, -15],
		[-80, 25],
		[100, 0],
		[1, 100],
		[1, -99],
		[1, -99.99],
		[1, -101],
		[250, -250],
		[0.01, 0.01],
		[0.3, 7.7],
		[1234.56, 24],
		[1234.56, 25.5],
		[99.99, 14],
		[-0.07, -33.33],
		[1e12, 1000],
		[1e12, -50],
		[-1e12, 99900],
		[3, 1e6],
		[7, -1e6],
	])('finds %d again after a change of %d%%', (number, percentage) => {
		const changed = calculate('applyChange', number, percentage).result;
		const before = calculate('beforeChange', changed, percentage).result;

		expect(Math.abs(before - number) / Math.abs(number)).toBeLessThan(1e-12);

		const change = calculate('percentageChange', number, changed).result;

		// The change of a negative number has the opposite sign: −80 + 25% is −100, a fall.
		expect(change).toBeCloseTo(number < 0 ? -percentage : percentage, 5);
	});

	it('lists the two numbers in the order they are asked, and no other', () => {
		const formData: IPercentageFormData = {
			kind: 'beforeChange',
			percentage: 15,
			part: 1,
			total: 2,
			from: 3,
			to: 92,
		};

		expect(calculatePercentage(formData).inputs).toEqual([
			{ name: 'to', label: 'numberAfter', value: 92 },
			{ name: 'percentage', label: 'change', value: 15 },
		]);
	});

	// useCalculationMutations keeps the typed text in the list after an update.
	it.each(percentageKinds)('reads typed text as numbers for $value', ({ value: kind }) => {
		const numbers = { kind, percentage: 15, part: 12, total: 80, from: 80, to: 92 };
		const text = { kind, percentage: '15', part: '12', total: '80', from: '80', to: '92' };

		expect(calculatePercentage(text as unknown as IPercentageFormData)).toEqual(
			calculatePercentage(numbers)
		);
	});
});
