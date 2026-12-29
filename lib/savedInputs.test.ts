import { describe, expect, it } from 'vitest';

import { getMissingDefaults, withMissingInputs } from './savedInputs';

interface FormData {
	amount?: number | null;
	rate?: number | null;
	fee?: number | null;
	old?: string;
}

const defaultValues: FormData = { amount: 1000, rate: 5, fee: null };

// As text, so that the order of the keys counts.
const open = (saved: FormData) => JSON.stringify(withMissingInputs(saved, defaultValues));

describe('withMissingInputs', () => {
	it.each([
		{
			case: 'uses the order of the defaults',
			saved: { rate: 3, amount: 200 },
			expected: '{"amount":200,"rate":3,"fee":null}',
		},
		{
			case: 'opens a missing value as empty, not as its default',
			saved: { amount: 200 },
			expected: '{"amount":200,"rate":null,"fee":null}',
		},
		{
			case: 'treats undefined as missing',
			saved: { amount: undefined, rate: 3 },
			expected: '{"amount":null,"rate":3,"fee":null}',
		},
		{
			case: 'keeps zeros',
			saved: { amount: 0, rate: 0, fee: 0 },
			expected: '{"amount":0,"rate":0,"fee":0}',
		},
		{
			case: 'keeps values that the defaults do not have, at the end',
			saved: { old: 'x', amount: 1, rate: 1 },
			expected: '{"amount":1,"rate":1,"fee":null,"old":"x"}',
		},
	])('$case', ({ saved, expected }) => {
		expect(open(saved)).toBe(expected);
	});

	it('changes nothing inside rows', () => {
		const rows = [{ weight: 80 }, { name: 'Fuel', arm: 2 }];
		const opened = withMissingInputs<{ rows: object[]; note?: string | null }>(
			{ rows },
			{ rows: [{ name: '', weight: 0, arm: 0 }], note: null }
		);

		expect(opened).toStrictEqual({
			rows: [{ weight: 80 }, { name: 'Fuel', arm: 2 }],
			note: null,
		});
	});

	it('does not change what it is given', () => {
		const saved: FormData = { rate: 3 };

		withMissingInputs(saved, defaultValues);

		expect(saved).toStrictEqual({ rate: 3 });
		expect(defaultValues).toStrictEqual({ amount: 1000, rate: 5, fee: null });
	});
});

describe('getMissingDefaults', () => {
	const defaults: FormData = { amount: 1000, rate: 5, fee: 2 };

	it('gives empty fields their defaults', () => {
		const formData = { amount: null, rate: undefined, fee: '' } as unknown as FormData;

		expect(getMissingDefaults(formData, ['amount', 'rate', 'fee'], defaults)).toStrictEqual(
			defaults
		);
	});

	it('leaves entered values alone, zeros too', () => {
		expect(getMissingDefaults({ amount: 3, rate: 0 }, ['amount', 'rate'], defaults)).toEqual(
			{}
		);
	});

	it('leaves out fields that it is not asked for', () => {
		expect(getMissingDefaults({ amount: null, rate: null }, ['rate'], defaults)).toStrictEqual({
			rate: 5,
		});
	});

	it('fills an opened calculation when another question is chosen', () => {
		const opened = withMissingInputs<FormData>({ amount: 7, rate: 3 }, defaults);

		expect(opened.fee).toBeNull();
		expect({ ...opened, ...getMissingDefaults(opened, ['fee'], defaults) }).toStrictEqual({
			amount: 7,
			rate: 3,
			fee: 2,
		});
	});
});
