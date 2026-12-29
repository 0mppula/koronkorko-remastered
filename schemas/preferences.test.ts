import { describe, expect, it } from 'vitest';

import * as schemas from '@/schemas/preferences';
import { issueFields, issueMessages, itRejectsMissingFields, t } from './testHelpers';

const unitPreferencesSchema = schemas.createUnitPreferencesSchema(t);
const userPreferencesSchema = schemas.createUserPreferencesSchema(t);

describe('unitPreferencesSchema', () => {
	const base = {
		speed: 'kmh',
		altitude: 'm',
		temperature: 'f',
		pressure: 'inhg',
		fuel: 'lb',
		distance: 'sm',
		verticalSpeed: 'ms',
		weight: 'lb',
		arm: 'in',
		runningDistance: 'mi',
		pace: 'minmi',
	};

	it('accepts valid input', () => {
		expect(unitPreferencesSchema.parse(base)).toEqual(base);
	});

	it('accepts every running distance and pace unit', () => {
		for (const runningDistance of ['km', 'mi']) {
			expect(unitPreferencesSchema.parse({ ...base, runningDistance }).runningDistance).toBe(
				runningDistance
			);
		}

		for (const pace of ['minkm', 'minmi']) {
			expect(unitPreferencesSchema.parse({ ...base, pace }).pace).toBe(pace);
		}
	});

	it('rejects unknown running distance and pace units', () => {
		let result = unitPreferencesSchema.safeParse({ ...base, runningDistance: 'nm' });

		expect(issueFields(result)).toEqual(['runningDistance']);
		expect(issueMessages(result)).toEqual(['Invalid running distance unit']);

		result = unitPreferencesSchema.safeParse({ ...base, pace: 'kmh' });

		expect(issueFields(result)).toEqual(['pace']);
		expect(issueMessages(result)).toEqual(['Invalid pace unit']);
	});

	it('accepts every weight unit', () => {
		for (const weight of ['kg', 'lb']) {
			expect(unitPreferencesSchema.parse({ ...base, weight }).weight).toBe(weight);
		}
	});

	it('rejects an unknown weight unit', () => {
		const result = unitPreferencesSchema.safeParse({ ...base, weight: 'st' });

		expect(issueFields(result)).toEqual(['weight']);
		expect(issueMessages(result)).toEqual(['Invalid weight unit']);
	});

	it('accepts every arm unit', () => {
		for (const arm of ['mm', 'cm', 'm', 'in']) {
			expect(unitPreferencesSchema.parse({ ...base, arm }).arm).toBe(arm);
		}
	});

	it('rejects an unknown arm unit', () => {
		const result = unitPreferencesSchema.safeParse({ ...base, arm: 'ft' });

		expect(issueFields(result)).toEqual(['arm']);
		expect(issueMessages(result)).toEqual(['Invalid arm unit']);
	});

	it('accepts every vertical speed unit', () => {
		for (const verticalSpeed of ['fpm', 'ms']) {
			expect(unitPreferencesSchema.parse({ ...base, verticalSpeed }).verticalSpeed).toBe(
				verticalSpeed
			);
		}
	});

	it('rejects an unknown vertical speed unit', () => {
		const result = unitPreferencesSchema.safeParse({ ...base, verticalSpeed: 'kt' });

		expect(issueFields(result)).toEqual(['verticalSpeed']);
		expect(issueMessages(result)).toEqual(['Invalid vertical speed unit']);
	});

	it('accepts every distance unit', () => {
		for (const distance of ['nm', 'km', 'sm']) {
			expect(unitPreferencesSchema.parse({ ...base, distance }).distance).toBe(distance);
		}
	});

	it('rejects an unknown distance unit', () => {
		const result = unitPreferencesSchema.safeParse({ ...base, distance: 'mi' });

		expect(issueFields(result)).toEqual(['distance']);
		expect(issueMessages(result)).toEqual(['Invalid distance unit']);
	});

	it('accepts every fuel unit', () => {
		for (const fuel of ['l', 'usgal', 'kg', 'lb']) {
			expect(unitPreferencesSchema.parse({ ...base, fuel }).fuel).toBe(fuel);
		}
	});

	it('rejects imperial gallons', () => {
		const result = unitPreferencesSchema.safeParse({ ...base, fuel: 'impgal' });

		expect(issueFields(result)).toEqual(['fuel']);
		expect(issueMessages(result)).toEqual(['Invalid fuel unit']);
	});

	it('rejects an unknown unit', () => {
		const result = unitPreferencesSchema.safeParse({ ...base, speed: 'furlongs' });

		expect(issueFields(result)).toEqual(['speed']);
		expect(issueMessages(result)).toEqual(['Invalid speed unit']);
	});

	itRejectsMissingFields(unitPreferencesSchema, base);
});

describe('userPreferencesSchema', () => {
	const base = {
		theme: 'dark',
		currency: 'eur',
		locale: 'en',
		units: {
			speed: 'kt',
			altitude: 'ft',
			temperature: 'c',
			pressure: 'hpa',
			fuel: 'l',
			distance: 'nm',
			verticalSpeed: 'fpm',
			weight: 'kg',
			arm: 'mm',
			runningDistance: 'km',
			pace: 'minkm',
		},
	};

	it('accepts valid input', () => {
		expect(userPreferencesSchema.parse(base)).toEqual(base);
	});

	it('drops unknown keys', () => {
		expect(userPreferencesSchema.parse({ ...base, isAdmin: true })).toEqual(base);
	});

	it('rejects missing units', () => {
		const result = userPreferencesSchema.safeParse({
			theme: 'dark',
			currency: 'eur',
			locale: 'en',
		});

		expect(issueMessages(result)).toEqual(['Unit preferences are required']);
	});

	it('rejects an unknown unit value', () => {
		const result = userPreferencesSchema.safeParse({
			...base,
			units: { ...base.units, temperature: 'k' },
		});

		expect(result.success ? [] : result.error.issues.map((issue) => issue.path)).toEqual([
			['units', 'temperature'],
		]);
		expect(issueMessages(result)).toEqual(['Invalid temperature unit']);
	});

	it('rejects an unknown currency', () => {
		const result = userPreferencesSchema.safeParse({ ...base, currency: 'btc' });

		expect(issueFields(result)).toEqual(['currency']);
		expect(issueMessages(result)).toEqual(['Invalid currency']);
	});

	it('rejects an unknown theme', () => {
		const result = userPreferencesSchema.safeParse({ ...base, theme: 'neon' });

		expect(issueFields(result)).toEqual(['theme']);
		expect(issueMessages(result)).toEqual(['Invalid theme']);
	});

	it.each(['light', 'dark', 'system'])('accepts the theme %s', (theme) => {
		expect(userPreferencesSchema.parse({ ...base, theme })).toEqual({ ...base, theme });
	});

	it.each(['en', 'fi', 'sv', 'es', 'zh'])('accepts the locale %s', (locale) => {
		expect(userPreferencesSchema.parse({ ...base, locale })).toEqual({ ...base, locale });
	});

	it.each(['de', 'FI', ''])('rejects the locale "%s"', (locale) => {
		const result = userPreferencesSchema.safeParse({ ...base, locale });

		expect(issueFields(result)).toEqual(['locale']);
		expect(issueMessages(result)).toEqual(['Invalid language']);
	});

	// Every caller sends the locale; only the stored Prisma field is optional.
	it('rejects a missing locale', () => {
		const input: Record<string, unknown> = { ...base };
		delete input.locale;

		const result = userPreferencesSchema.safeParse(input);

		expect(issueFields(result)).toEqual(['locale']);
		expect(issueMessages(result)).toEqual(['Invalid language']);
	});

	itRejectsMissingFields(userPreferencesSchema, base);
});
