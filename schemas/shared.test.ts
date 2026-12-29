import { describe, expect, it, vi } from 'vitest';

import {
	BASE_UNITS,
	formDataFromBaseUnits,
	fromBaseUnit,
	toBaseUnit,
	UnitQuantity,
} from '@/lib/units';
import * as schemas from '@/schemas/shared';
import { issueFields, issueMessages, t } from './testHelpers';

const unitNumberFieldSchema = (
	field: string,
	quantity: UnitQuantity,
	unit: string,
	limits: Parameters<typeof schemas.unitNumberFieldSchema>[4]
) => schemas.unitNumberFieldSchema(t, field, quantity, unit, limits);

const calculationNameStringSchema = schemas.createCalculationNameStringSchema(t);
const calculationNameFormDataSchema = schemas.createCalculationNameFormDataSchema(t);

describe('calculationNameStringSchema', () => {
	it('accepts a normal name', () => {
		expect(calculationNameStringSchema.parse('Retirement plan')).toBe('Retirement plan');
	});

	it('trims surrounding whitespace', () => {
		expect(calculationNameStringSchema.parse('  Retirement  ')).toBe('Retirement');
	});

	it('accepts exactly 30 characters', () => {
		expect(calculationNameStringSchema.safeParse('a'.repeat(30)).success).toBe(true);
	});

	it('counts a Chinese character as one', () => {
		// 30 characters.
		const name = '我的退休计划每月存入五百元直到二零五零年按百分之五年利率计算';

		expect(calculationNameStringSchema.parse(name)).toBe(name);
		expect(issueMessages(calculationNameStringSchema.safeParse(`${name}一`))).toEqual([
			'Name cannot be longer than 30 characters',
		]);
	});

	it('rejects 31 characters', () => {
		const result = calculationNameStringSchema.safeParse('a'.repeat(31));

		expect(issueMessages(result)).toEqual(['Name cannot be longer than 30 characters']);
	});

	it.each(['', '   '])('rejects the empty name %j', (name) => {
		const result = calculationNameStringSchema.safeParse(name);

		expect(issueMessages(result)).toEqual(['Name cannot be empty']);
	});

	it('rejects a missing name', () => {
		const result = calculationNameStringSchema.safeParse(undefined);

		expect(issueMessages(result)).toEqual(['Name is required']);
	});

	it('does not coerce numbers', () => {
		expect(calculationNameStringSchema.safeParse(123).success).toBe(false);
	});

	it('rejects a non-string name', () => {
		expect(issueMessages(calculationNameStringSchema.safeParse(123))).toEqual([
			'Name has to be a string',
		]);
	});
});

describe('calculationNameFormDataSchema', () => {
	it('accepts and trims a name', () => {
		expect(calculationNameFormDataSchema.parse({ name: ' Plan ' })).toEqual({ name: 'Plan' });
	});

	it('rejects an empty object', () => {
		const result = calculationNameFormDataSchema.safeParse({});

		expect(issueFields(result)).toEqual(['name']);
	});
});

// Speed limits in kt: 200 kt = 370.4 km/h (1 NM = 1852 m) ≈ 230.1558 mph (1 mi = 1609.344 m).
describe('unitNumberFieldSchema', () => {
	const windSpeed = (unit: string) =>
		unitNumberFieldSchema('Wind speed', 'speed', unit, { min: 0, max: 200 });

	it('accepts values within the limits in base units', () => {
		expect(windSpeed('kt').parse(200)).toBe(200);
		expect(windSpeed('kt').parse(0)).toBe(0);
	});

	it('accepts the limit in a non-base unit', () => {
		expect(windSpeed('kmh').parse(370.4)).toBe(370.4);
	});

	it('rejects values above the limit with the limit in the user unit', () => {
		const result = windSpeed('kmh').safeParse(370.5);

		expect(result.success).toBe(false);
		expect(issueMessages(result)).toEqual(['Wind speed cannot be greater than 370.40 km/h']);
	});

	it('rounds a shown maximum down in the user unit', () => {
		// 230.16 mph ≈ 200.0004 kt is above the limit, so the shown limit is 230.15 mph.
		expect(issueMessages(windSpeed('mph').safeParse(230.16))).toEqual([
			'Wind speed cannot be greater than 230.15 mph',
		]);
	});

	it('accepts the shown maximum in the user unit and in base units', () => {
		expect(windSpeed('mph').safeParse(230.15).success).toBe(true);
		expect(windSpeed('kt').safeParse(toBaseUnit(230.15, 'speed', 'mph')).success).toBe(true);
	});

	it('accepts a value saved at the limit after converting it to the user unit', () => {
		expect(windSpeed('mph').safeParse(fromBaseUnit(200, 'speed', 'mph')).success).toBe(true);

		const { windSpeed: imported } = formDataFromBaseUnits(
			{ windSpeed: 200 },
			{ windSpeed: 'speed' },
			{ ...BASE_UNITS, speed: 'mph' }
		);

		expect(windSpeed('mph').safeParse(imported).success).toBe(true);
	});

	it('rounds a shown minimum up in the user unit', () => {
		// 15 kt ≈ 17.2617 mph, so the shown minimum is 17.27 mph.
		const trueAirspeed = unitNumberFieldSchema('True airspeed', 'speed', 'mph', { min: 15 });

		expect(issueMessages(trueAirspeed.safeParse(17.26))).toEqual([
			'True airspeed cannot be lower than 17.27 mph',
		]);
		expect(trueAirspeed.safeParse(17.27).success).toBe(true);
	});

	it('rejects values below an inclusive minimum', () => {
		// -60 °C = -76 °F
		const temperature = unitNumberFieldSchema('Temperature', 'temperature', 'f', { min: -60 });

		expect(temperature.parse(-76)).toBe(-76);
		expect(issueMessages(temperature.safeParse(-76.1))).toEqual([
			'Temperature cannot be lower than -76.00 °F',
		]);
	});

	it('rejects the minimum when it is exclusive', () => {
		const trueAirspeed = unitNumberFieldSchema('True airspeed', 'speed', 'kt', {
			min: 0,
			minExclusive: true,
		});

		expect(trueAirspeed.parse(0.1)).toBe(0.1);
		expect(issueMessages(trueAirspeed.safeParse(0))).toEqual([
			'True airspeed must be greater than 0.00 kt',
		]);
	});

	it('coerces numeric strings', () => {
		expect(windSpeed('kmh').parse('18.52')).toBe(18.52);
	});

	it('keeps the number field messages', () => {
		expect(issueMessages(windSpeed('kt').safeParse('abc'))).toEqual([
			'Wind speed has to be a number',
		]);
	});

	it('shows limits with a dot regardless of the default locale', () => {
		const NumberFormat = Intl.NumberFormat;

		// Simulates a Finnish browser: Intl.NumberFormat without a locale formats as fi-FI.
		vi.stubGlobal(
			'Intl',
			Object.create(Intl, {
				NumberFormat: {
					value: function (locales?: string, options?: Intl.NumberFormatOptions) {
						return new NumberFormat(locales ?? 'fi-FI', options);
					},
				},
			})
		);

		try {
			expect(issueMessages(windSpeed('kmh').safeParse(371))).toEqual([
				'Wind speed cannot be greater than 370.40 km/h',
			]);
		} finally {
			vi.unstubAllGlobals();
		}
	});
});
