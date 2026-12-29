import { describe, expect, it } from 'vitest';

import {
	formatCalories,
	formatCurrency,
	formatHeartRate,
	formatHeartRateRange,
	formatHoursMinutes,
	formatHoursMinutesSeconds,
	formatMinutes,
	formatMinutesSeconds,
	getContributionFrequency,
	getDepositFrequency,
	getDurationMultiplier,
	getFitnessActivity,
	getFuelDensity,
	getFuelTypeLabel,
	getFuelUnitContext,
	getTextDirection,
} from '@/lib/utils';
import {
	compoundFrequencies,
	contributionFrequencies,
	depositFrequencies,
	descentInputOptions,
	descentSolveForOptions,
	durationMultipliers,
	fitnessActivities,
	percentageKinds,
	runningPaceSolveForOptions,
	stationTypes,
	timeSpeedDistanceSolveForOptions,
	variationDirections,
	windTypes,
} from '@/constants/data';
import enAviation from '@/messages/en/aviation.json';
import enEveryday from '@/messages/en/everyday.json';
import enFinance from '@/messages/en/finance.json';
import enFitness from '@/messages/en/fitness.json';
import enValidation from '@/messages/en/validation.json';
import esFitness from '@/messages/es/fitness.json';
import fiFitness from '@/messages/fi/fitness.json';
import svFitness from '@/messages/sv/fitness.json';
import zhFitness from '@/messages/zh/fitness.json';

// Intl uses non-breaking spaces (e.g. fi-FI), so compare with plain spaces.
const normalize = (value: string) => value.replace(/\s/g, ' ');

describe('getTextDirection', () => {
	it.each(['−5.00 °C', '1:23:45', 'Boeing 737', '270° / 15 kt', '€1,250.00', '侧风', ''])(
		'reads "%s" from left to right',
		(text) => {
			expect(getTextDirection(text)).toBe('ltr');
		}
	);

	it.each(['15 kt من اليمين', 'غير متاح', '15 kt מימין'])(
		'reads "%s" from right to left',
		(text) => {
			expect(getTextDirection(text)).toBe('rtl');
		}
	);
});

describe('formatCurrency', () => {
	it('defaults to USD', () => {
		expect(formatCurrency(1234.56)).toBe('$1,234.56');
	});

	it('formats each currency with its locale', () => {
		expect(formatCurrency(1234.56, 'usd')).toBe('$1,234.56');
		expect(normalize(formatCurrency(1234.56, 'eur'))).toBe('1 234,56 €');
		expect(formatCurrency(1234.56, 'gbp')).toBe('£1,234.56');
		expect(formatCurrency(1234, 'jpy')).toBe('¥1,234');
		expect(formatCurrency(1234567.89, 'inr')).toBe('₹1,234,567.89');
	});

	it('formats negative values', () => {
		expect(formatCurrency(-1234.5)).toBe('-$1,234.50');
	});

	it('rounds to the maximum fraction digits', () => {
		expect(formatCurrency(1234.567)).toBe('$1,234.57');
		expect(formatCurrency(1234.567, 'usd', 0)).toBe('$1,235');
	});

	it('formats very large values', () => {
		expect(formatCurrency(1e12)).toBe('$1,000,000,000,000.00');
	});

	it('formats zero', () => {
		expect(formatCurrency(0, 'usd')).toBe('$0.00');
		expect(normalize(formatCurrency(0, 'eur'))).toBe('0,00 €');
		expect(formatCurrency(0, 'gbp')).toBe('£0.00');
		expect(formatCurrency(0, 'inr')).toBe('₹0.00');
	});

	// FINDING: zero yen is hardcoded as '¥0.00', but JPY has no minor unit (ISO 4217)
	it('formats zero yen without decimals', () => {
		expect(formatCurrency(0, 'jpy')).toBe('¥0');
	});

	it('formats zero with Intl when formatZero is false', () => {
		expect(formatCurrency(0, 'usd', 2, false)).toBe('$0.00');
	});

	it('falls back to zero for NaN', () => {
		expect(formatCurrency(NaN, 'usd')).toBe('$0.00');
		expect(normalize(formatCurrency(NaN, 'eur'))).toBe('0,00 €');
	});
});

describe('getFuelDensity', () => {
	it('returns the FAA-H-8083-1B weights in kg/L', () => {
		// 6.0 and 6.68 lb/US gal × 0.45359237 kg/lb ÷ 3.785411784 L/US gal
		expect(getFuelDensity('avgas')).toBeCloseTo(0.71896, 5);
		expect(getFuelDensity('jetA')).toBeCloseTo(0.80044, 5);
	});

	it('gives 6.0 and 6.68 lb per US gallon when converted back', () => {
		expect((getFuelDensity('avgas')! * 3.785411784) / 0.45359237).toBeCloseTo(6, 12);
		expect((getFuelDensity('jetA')! * 3.785411784) / 0.45359237).toBeCloseTo(6.68, 12);
	});

	it('returns undefined for an unknown fuel type', () => {
		expect(getFuelDensity('diesel')).toBeUndefined();
		expect(getFuelUnitContext({ fuelType: 'diesel' })).toEqual({
			fuelDensityKgPerL: undefined,
		});
	});

	it('gives the unit context of a fuel type', () => {
		expect(getFuelUnitContext({ fuelType: 'jetA' })).toEqual({
			fuelDensityKgPerL: getFuelDensity('jetA'),
		});
	});
});

describe('getFuelTypeLabel', () => {
	it('returns the label of a fuel type', () => {
		expect(getFuelTypeLabel('avgas')).toBe('AVGAS');
		expect(getFuelTypeLabel('jetA')).toBe('Jet A');
	});
});

describe('getDurationMultiplier', () => {
	it('returns the option of a duration multiplier', () => {
		expect(getDurationMultiplier(12).id).toBe('years');
		expect(getDurationMultiplier(3).id).toBe('quarters');
		expect(getDurationMultiplier(1).id).toBe('months');
	});

	it('falls back to years for an unknown value', () => {
		expect(getDurationMultiplier(5).id).toBe('years');
	});
});

describe('getContributionFrequency', () => {
	it('returns the option of a contribution frequency', () => {
		expect(getContributionFrequency(1).id).toBe('annually');
		expect(getContributionFrequency(2).id).toBe('semiAnnually');
		expect(getContributionFrequency(4).id).toBe('quarterly');
		expect(getContributionFrequency(12).id).toBe('monthly');
	});

	it('falls back to annually for an unknown value', () => {
		expect(getContributionFrequency(3).id).toBe('annually');
	});
});

describe('getDepositFrequency', () => {
	it('returns the option of a stored deposit frequency in days', () => {
		expect(getDepositFrequency(7).id).toBe('weekly');
		expect(getDepositFrequency(30.416666666666666666666666666667).id).toBe('monthly');
		expect(getDepositFrequency(365 / 12).id).toBe('monthly');
		expect(getDepositFrequency(91.25).id).toBe('quarterly');
		expect(getDepositFrequency(365).id).toBe('yearly');
	});

	it('falls back to yearly for an unknown value', () => {
		expect(getDepositFrequency(10).id).toBe('yearly');
	});

	// Prisma stores 30.416666666666668 in MongoDB as 30.41666666666667.
	it.fails('BUG: finds the monthly option for a value read back from the database', () => {
		expect(getDepositFrequency(30.41666666666667).id).toBe('monthly');
	});
});

// Reports and selects look labels up by id, so a missing message only shows at runtime.
describe('finance option messages', () => {
	const ids = (options: readonly { id: string }[]) => options.map(({ id }) => id).sort();

	it.each([
		['durationMultipliers', durationMultipliers],
		['contributionFrequencies', contributionFrequencies],
		['depositFrequencies', depositFrequencies],
		['compoundFrequencies', compoundFrequencies],
	] as const)('has an English label for every %s id and no other', (list, options) => {
		expect(Object.keys(enFinance.options[list]).sort()).toEqual(ids(options));
	});

	it.each([
		['durationValues', '{duration}', durationMultipliers],
		['contributionAmounts', '{amount}', contributionFrequencies],
		['depositAmounts', '{amount}', depositFrequencies],
	] as const)('has an English %s message with %s for every id', (list, argument, options) => {
		const messages: Record<string, string> = enFinance.options[list];

		expect(Object.keys(messages).sort()).toEqual(ids(options));

		for (const message of Object.values(messages)) {
			expect(message).toContain(argument);
		}
	});
});

// Aviation selects and radio groups look labels up by value.
describe('aviation option messages', () => {
	it.each([
		['timeSpeedDistanceSolveForOptions', timeSpeedDistanceSolveForOptions],
		['variationDirections', variationDirections],
		['windTypes', windTypes],
		['descentSolveForOptions', descentSolveForOptions],
		['descentInputOptions', descentInputOptions],
		['stationTypes', stationTypes],
	] as const)('has an English label for every %s value and no other', (list, options) => {
		expect(Object.keys(enAviation.options[list]).sort()).toEqual(
			options.map(({ value }) => value).sort()
		);
	});
});

// The activity select and the running pace radio group look labels up by value.
describe('fitness option messages', () => {
	it.each([
		['runningPaceSolveForOptions', runningPaceSolveForOptions],
		['fitnessActivities', fitnessActivities],
	] as const)('has an English label for every %s value and no other', (list, options) => {
		expect(Object.keys(enFitness.options[list]).sort()).toEqual(
			options.map(({ value }) => value).sort()
		);
	});

	// Only the words are translated; Compendium speeds, paces, reps and watts stay as in English.
	it.each([
		['fi', fiFitness.options.fitnessActivities],
		['sv', svFitness.options.fitnessActivities],
		['es', esFitness.options.fitnessActivities],
		['zh', zhFitness.options.fitnessActivities],
	] as const)('keeps the numbers and units of every activity label in %s', (locale, labels) => {
		const tokens = (label: string) => label.match(/<?\d+(?:\.\d+)?|mph|km\/h|min\/mile|\bW\b/g);

		for (const { value } of fitnessActivities) {
			expect(tokens(labels[value]), `${locale} ${value}`).toEqual(
				tokens(enFitness.options.fitnessActivities[value])
			);
		}
	});
});

// The question radio group looks labels up by value, and its two inputs by label.
describe('everyday option messages', () => {
	it.each([['percentageKinds', percentageKinds]] as const)(
		'has an English label for every %s value and no other',
		(list, options) => {
			expect(Object.keys(enEveryday.options[list]).sort()).toEqual(
				options.map(({ value }) => value).sort()
			);
		}
	);

	it('has an English name for every input, the same in the form and in the messages', () => {
		const labels = percentageKinds.flatMap(({ fields }) => fields.map(({ label }) => label));

		for (const label of labels) {
			expect(enEveryday.percentage[label]).toBe(enValidation.percentage.fields[label]);
		}

		expect(Object.keys(enValidation.percentage.fields).sort()).toEqual(
			Array.from(new Set(labels)).sort()
		);
	});
});

describe('formatHoursMinutes', () => {
	it('splits minutes into hours and minutes', () => {
		expect(formatHoursMinutes(90)).toBe('1 h 30 min');
		expect(formatHoursMinutes(45)).toBe('0 h 45 min');
		expect(formatHoursMinutes(1440)).toBe('24 h 0 min');
		expect(formatHoursMinutes(0)).toBe('0 h 0 min');
		expect(formatHoursMinutes(120)).toBe('2 h 0 min');
	});

	it('rounds to whole minutes before splitting', () => {
		expect(formatHoursMinutes(59.6)).toBe('1 h 0 min');
		expect(formatHoursMinutes(90.4)).toBe('1 h 30 min');
	});

	it('falls back to zero for NaN', () => {
		expect(formatHoursMinutes(NaN)).toBe('0 h 0 min');
	});
});

describe('formatMinutesSeconds', () => {
	it('splits seconds into minutes and seconds', () => {
		expect(formatMinutesSeconds(120)).toBe('2 min 0 s');
		expect(formatMinutesSeconds(45)).toBe('0 min 45 s');
		expect(formatMinutesSeconds(0)).toBe('0 min 0 s');
		expect(formatMinutesSeconds(3777.025)).toBe('62 min 57 s');
	});

	it('rounds to whole seconds before splitting', () => {
		expect(formatMinutesSeconds(68.5077)).toBe('1 min 9 s');
		expect(formatMinutesSeconds(59.6)).toBe('1 min 0 s');
		expect(formatMinutesSeconds(59.4)).toBe('0 min 59 s');
	});

	it('falls back to zero for NaN', () => {
		expect(formatMinutesSeconds(NaN)).toBe('0 min 0 s');
	});
});

// Expected values: /tmp/running_pace.py (Python decimal, whole seconds, halves up).
describe('formatHoursMinutesSeconds', () => {
	it('splits minutes into hours, minutes and seconds', () => {
		expect(formatHoursMinutesSeconds(27.5)).toBe('0 h 27 min 30 s');
		expect(formatHoursMinutesSeconds(90)).toBe('1 h 30 min 0 s');
		expect(formatHoursMinutesSeconds(1440)).toBe('24 h 0 min 0 s');
		expect(formatHoursMinutesSeconds(0)).toBe('0 h 0 min 0 s');
	});

	it('rounds to whole seconds before splitting', () => {
		expect(formatHoursMinutesSeconds(59 + 59.6 / 60)).toBe('1 h 0 min 0 s');
		expect(formatHoursMinutesSeconds(59 + 59.4 / 60)).toBe('0 h 59 min 59 s');
		expect(formatHoursMinutesSeconds(0.004)).toBe('0 h 0 min 0 s');
	});

	it('falls back to zero for NaN', () => {
		expect(formatHoursMinutesSeconds(NaN)).toBe('0 h 0 min 0 s');
	});
});

describe('formatMinutes', () => {
	it('formats minutes with up to 2 decimals', () => {
		expect(formatMinutes(45)).toBe('45 min');
		expect(formatMinutes(30.5)).toBe('30.5 min');
		expect(formatMinutes(0)).toBe('0 min');
		expect(formatMinutes(NaN)).toBe('0 min');
	});
});

describe('formatHeartRate', () => {
	it('formats whole bpm', () => {
		expect(formatHeartRate(180)).toBe('180 bpm');
		expect(formatHeartRate(0)).toBe('0 bpm');
	});

	it('rounds to whole bpm, halves up', () => {
		expect(formatHeartRate(190.5)).toBe('191 bpm');
		expect(formatHeartRate(195.4)).toBe('195 bpm');
		expect(formatHeartRate(116.6)).toBe('117 bpm');
	});

	it('falls back to zero for NaN', () => {
		expect(formatHeartRate(NaN)).toBe('0 bpm');
	});
});

describe('formatHeartRateRange', () => {
	it('formats a range in whole bpm', () => {
		expect(formatHeartRateRange(114, 133)).toBe('114–133 bpm');
		expect(formatHeartRateRange(108, 126)).toBe('108–126 bpm');
	});

	it('rounds each bound to whole bpm, halves up', () => {
		expect(formatHeartRateRange(90.5, 108.6)).toBe('91–109 bpm');
		expect(formatHeartRateRange(95.25, 114.3)).toBe('95–114 bpm');
	});

	it('falls back to zero for NaN', () => {
		expect(formatHeartRateRange(NaN, NaN)).toBe('0–0 bpm');
	});
});

// Codes and METs copied from the 2024 Adult Compendium pages on pacompendium.com (opened 2026-12-02),
// all measured values (not marked red). km/h = mph × 1.609344 rounded half up to 1 decimal, computed
// with Python decimal (/tmp/calories_burned.py). The last column is the English label in fitness.json.
describe('fitnessActivities', () => {
	it.each([
		// /walking/
		['walkingModerate', '17190', 3.8, 'Walking, 2.8 to 3.4 mph / 4.5–5.5 km/h, moderate pace'],
		[
			'walkingBrisk',
			'17200',
			4.8,
			'Walking, 3.5 to 3.9 mph / 5.6–6.3 km/h, brisk, for exercise',
		],
		['hiking', '17082', 5.3, 'Hiking, normal pace, fields and hillsides, no load'],
		// /running/
		['runningSlow', '12030', 8.5, 'Running, 5.0 to 5.2 mph / 8.0–8.4 km/h (12 min/mile)'],
		['runningModerate', '12050', 9.3, 'Running, 6-6.3 mph / 9.7–10.1 km/h (10 min/mile)'],
		['runningFast', '12080', 11.8, 'Running, 7.5 mph / 12.1 km/h (8 min/mile)'],
		// /bicycling/
		['cyclingLeisure', '01010', 4.0, 'Bicycling, <10 mph / <16.1 km/h, leisure'],
		[
			'cyclingModerate',
			'01030',
			8.0,
			'Bicycling, 12-13.9 mph / 19.3–22.4 km/h, leisure, moderate effort',
		],
		// /water-activities/
		['swimmingSlow', '18240', 5.8, 'Swimming laps, freestyle, slow, recreational'],
		['swimmingFast', '18230', 9.8, 'Swimming laps, freestyle, fast, vigorous effort'],
		// /conditioning-exercise/
		['weightTraining', '02054', 3.5, 'Weight training, multiple exercises, 8–15 reps'],
		[
			'weightTrainingVigorous',
			'02050',
			6.0,
			'Weight lifting, power lifting or body building, vigorous',
		],
		['ellipticalModerate', '02048', 5.0, 'Elliptical trainer, moderate effort'],
		['rowingMachineModerate', '02071', 5.0, 'Rowing, stationary ergometer, <100 W, moderate'],
		['yoga', '02175', 2.3, 'Yoga, general'],
	] as const)('%s is Compendium code %s, %d MET', (value, compendiumCode, met, label) => {
		expect(getFitnessActivity(value)).toEqual({ value, met, compendiumCode });
		expect(enFitness.options.fitnessActivities[value]).toBe(label);
	});

	it('has 15 activities with unique values and codes', () => {
		expect(fitnessActivities).toHaveLength(15);
		expect(new Set(fitnessActivities.map((a) => a.value)).size).toBe(15);
		expect(new Set(fitnessActivities.map((a) => a.compendiumCode)).size).toBe(15);
	});
});

describe('formatCalories', () => {
	it('shows whole kcal with grouping', () => {
		expect(formatCalories(651)).toBe('651 kcal');
		expect(formatCalories(1029)).toBe('1,029 kcal');
		expect(formatCalories(163.2932532)).toBe('163 kcal');
		expect(formatCalories(141600)).toBe('141,600 kcal');
	});

	it('rounds halves up', () => {
		expect(formatCalories(0.5)).toBe('1 kcal');
		expect(formatCalories(210.5)).toBe('211 kcal');
		expect(formatCalories(0.0003833)).toBe('0 kcal');
	});

	it('falls back to zero for NaN', () => {
		expect(formatCalories(NaN)).toBe('0 kcal');
	});
});
