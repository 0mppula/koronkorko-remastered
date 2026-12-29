import { createTranslator } from 'next-intl';
import { describe, expect, it } from 'vitest';

import type { Messages } from '@/i18n/messages';
import { percentageKinds } from '@/constants/data';
import { calculatePercentage } from '@/lib/calculatorFns/everyday';
import { getPercentageRows } from '@/lib/reportRows/everyday';
import enEveryday from '@/messages/en/everyday.json';
import { IPercentageFormData } from '@/types/calculations';

const t = createTranslator({
	locale: 'en',
	messages: { everyday: enEveryday } as Messages,
	namespace: 'everyday',
});

// Finance numbers are shown in the locale of the browser, always with 2 decimals.
const shown = (value: number) =>
	new Intl.NumberFormat(undefined, {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2,
	}).format(value);

const getRows = (formData: Partial<IPercentageFormData>) =>
	getPercentageRows(
		calculatePercentage({
			kind: 'percentOf',
			percentage: null,
			part: null,
			total: null,
			from: null,
			to: null,
			...formData,
		}),
		{ t }
	);

const getTexts = (formData: Partial<IPercentageFormData>) =>
	getRows(formData).map(({ id, label, value }) => [id, label, value]);

describe('getPercentageRows', () => {
	it('starts with the result, then the inputs', () => {
		expect(getRows({ kind: 'percentOf', percentage: 15, total: 80 })).toEqual([
			{ id: 'result', label: 'Result', value: shown(12), number: 12 },
			{
				id: 'percentage',
				label: 'Percentage',
				value: `${shown(15)}%`,
				number: 15,
				startsGroup: true,
			},
			{ id: 'total', label: 'Total', value: shown(80), number: 80, startsGroup: false },
		]);
	});

	it('shows a share in percent', () => {
		expect(getTexts({ kind: 'percentageShare', part: 12, total: 80 })).toEqual([
			['result', 'Result', `${shown(15)}%`],
			['part', 'Part', shown(12)],
			['total', 'Total', shown(80)],
		]);
	});

	it('shows the difference for the questions about a change', () => {
		expect(getTexts({ kind: 'percentageChange', from: 80, to: 92 })).toEqual([
			['result', 'Result', `${shown(15)}%`],
			['difference', 'Difference', shown(12)],
			['from', 'From', shown(80)],
			['to', 'To', shown(92)],
		]);
		expect(getTexts({ kind: 'applyChange', from: 80, percentage: -100 })).toEqual([
			['result', 'Result', shown(0)],
			['difference', 'Difference', shown(-80)],
			['from', 'Number before the change', shown(80)],
			['percentage', 'Change in percent', `${shown(-100)}%`],
		]);
		expect(getTexts({ kind: 'beforeChange', to: 92, percentage: 15 })).toEqual([
			['result', 'Result', shown(80)],
			['difference', 'Difference', shown(12)],
			['to', 'Number after the change', shown(92)],
			['percentage', 'Change in percent', `${shown(15)}%`],
		]);
	});

	it('keeps the unrounded value behind the shown text', () => {
		const [result] = getRows({ kind: 'percentageShare', part: 1, total: 3 });

		expect(result.value).toBe(`${shown(33.33)}%`);
		expect(result.number).toBeCloseTo(100 / 3, 10);
	});

	it('never shows a negative zero', () => {
		// −0.1% of 1 is −0.001.
		const [result, percentage] = getRows({ percentage: -0.1, total: 1 });

		expect(result.value).toBe(shown(0));
		expect(result.number).toBeCloseTo(-0.001, 12);
		expect(percentage.value).toBe(`${shown(-0.1)}%`);

		expect(getRows({ kind: 'percentageShare', part: -1, total: 1e6 })[0].value).toBe(
			`${shown(0)}%`
		);
		expect(getRows({ percentage: -15, total: 0 })[0].value).toBe(shown(0));
	});

	it.each(percentageKinds)('has unique ids and one divider for $value', ({ value: kind }) => {
		const rows = getRows({ kind, percentage: 15, part: 12, total: 80, from: 80, to: 92 });

		expect(new Set(rows.map(({ id }) => id)).size).toBe(rows.length);
		expect(rows.filter(({ startsGroup }) => startsGroup)).toHaveLength(1);
	});
});
