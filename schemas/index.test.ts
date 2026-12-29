import { createTranslator } from 'next-intl';
import { describe, expect, it } from 'vitest';

import type { Messages } from '@/i18n/messages';
import { BASE_UNITS } from '@/lib/units';
import fiValidation from '@/messages/fi/validation.json';
import * as schemas from '@/schemas';
import { issueMessages } from './testHelpers';

// Expected texts are the reviewed messages in messages/fi/validation.json.
describe('Finnish messages', () => {
	const tFi = createTranslator({
		locale: 'fi',
		messages: { validation: fiValidation } as Messages,
		namespace: 'validation',
	});
	const crosswind = { runwayHeading: 60, windDirection: 90, windSpeed: 20 };

	it('inserts the field name into the generic messages', () => {
		const markup = schemas.createMarkupFormDataSchema(tFi);

		expect(issueMessages(markup.safeParse({ cost: 'abc', salesPrice: 1 }))).toEqual([
			'Hankintahinta: arvon on oltava luku',
		]);
		expect(issueMessages(markup.safeParse({ cost: -1, salesPrice: 1 }))).toEqual([
			'Hankintahinta: arvo ei voi olla negatiivinen',
		]);
		expect(
			issueMessages(
				schemas
					.createEventProbabilityFormDataSchema(tFi)
					.safeParse({ eventProbabilityPercent: 50, eventTries: 1.5 })
			)
		).toEqual(['Yrityskertojen määrä: arvon on oltava kokonaisluku']);
		expect(
			issueMessages(schemas.createCalculationNameStringSchema(tFi).safeParse('a'.repeat(31)))
		).toEqual(['Nimi: arvo voi olla enintään 30 merkkiä pitkä']);
	});

	it('inserts the limits into the generic messages', () => {
		const dividendYield = schemas.createDividendYieldFormDataSchema(tFi);
		const crosswindKt = schemas.createCrosswindFormDataSchema(BASE_UNITS, tFi);
		const crosswindKmh = schemas.createCrosswindFormDataSchema(
			{ ...BASE_UNITS, speed: 'kmh' },
			tFi
		);

		expect(
			issueMessages(
				dividendYield.safeParse({
					dividendAmount: 1,
					distributionFrequency: 4,
					sharePrice: 0,
				})
			)
		).toEqual(['Osakekurssi: arvon on oltava suurempi kuin 0']);
		expect(issueMessages(crosswindKt.safeParse({ ...crosswind, windSpeed: -1 }))).toEqual([
			'Tuulen nopeus: arvo ei voi olla pienempi kuin 0.00 kt',
		]);
		expect(issueMessages(crosswindKmh.safeParse({ ...crosswind, windSpeed: 371 }))).toEqual([
			'Tuulen nopeus: arvo ei voi olla suurempi kuin 370.40 km/h',
		]);
		expect(issueMessages(crosswindKt.safeParse({ ...crosswind, runwayHeading: 0 }))).toEqual([
			'Kiitotien suunta: arvon on oltava vähintään 1 ja enintään 360',
		]);
		expect(
			issueMessages(
				schemas
					.createHeartRateZonesFormDataSchema(tFi)
					.safeParse({ age: 17, restingHeartRate: null, maxHeartRate: null })
			)
		).toEqual(['Ikä: arvon on oltava vähintään 18']);
	});

	it('uses the required message for an empty given field', () => {
		const result = schemas
			.createTimeSpeedDistanceFormDataSchema(BASE_UNITS, tFi)
			.safeParse({ solveFor: 'time', distance: '', groundspeed: 140 });

		expect(issueMessages(result)).toEqual(['Matka: arvo on pakollinen']);
	});

	it('names the numbers of the percentage questions', () => {
		const percentage = schemas.createPercentageFormDataSchema(tFi);

		expect(issueMessages(percentage.safeParse({ kind: 'applyChange', from: 80 }))).toEqual([
			'Muutos prosentteina: arvo on pakollinen',
		]);
		expect(
			issueMessages(percentage.safeParse({ kind: 'percentageShare', part: 12, total: 0 }))
		).toEqual(['Nollasta ei voi laskea prosenttiosuutta']);
	});

	it('uses whole sentences for cross-field messages', () => {
		const crosswindKt = schemas.createCrosswindFormDataSchema(BASE_UNITS, tFi);

		expect(issueMessages(crosswindKt.safeParse({ ...crosswind, gustSpeed: 15 }))).toEqual([
			'Puuskanopeuden on oltava suurempi kuin tuulen nopeus',
		]);
	});
});
