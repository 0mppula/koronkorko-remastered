import { describe, expect, it } from 'vitest';

import * as api from '@/constants/api';
import { calculators } from '@/constants/calculators';

const constantsEndingIn = (suffix: string) =>
	Object.entries(api).flatMap(([name, value]) => (name.endsWith(suffix) ? [value] : []));

describe('getCalculationsApiUrl and getCalculationsQueryKey', () => {
	it('are built from the address of the calculator', () => {
		expect(api.getCalculationsApiUrl('crosswind')).toBe('/api/crosswind-calculations');
		expect(api.getCalculationsQueryKey('priceToEarningsRatio')).toBe(
			'price-to-earnings-ratio-calculations'
		);
	});

	// The pages use the constants, the save API looks the names up in the list.
	it('give every constant that the pages use', () => {
		const ids = calculators.map(({ id }) => id);

		expect(ids.map(api.getCalculationsApiUrl)).toEqual(
			expect.arrayContaining(constantsEndingIn('_CALCULATIONS_API_URL'))
		);
		expect(ids.map(api.getCalculationsQueryKey)).toEqual(
			expect.arrayContaining(constantsEndingIn('_CALCULATIONS_QUERY_KEY'))
		);
		expect(constantsEndingIn('_CALCULATIONS_API_URL')).toHaveLength(28);
	});
});
