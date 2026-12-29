import { describe, expect, it } from 'vitest';

import { BASE_UNITS, formDataFromBaseUnits, UnitPreferences } from '@/lib/units';
import * as schemas from '@/schemas/fitness';
import {
	issueFields,
	issueMessages,
	itRejectsMissingFields,
	itRejectsNegativeFields,
	t,
} from './testHelpers';

const heartRateZonesFormDataSchema = schemas.createHeartRateZonesFormDataSchema(t);

const createRunningPaceFormDataSchema = (units: UnitPreferences) =>
	schemas.createRunningPaceFormDataSchema(units, t);
const createOneRepMaxFormDataSchema = (units: UnitPreferences) =>
	schemas.createOneRepMaxFormDataSchema(units, t);
const createCaloriesBurnedFormDataSchema = (units: UnitPreferences) =>
	schemas.createCaloriesBurnedFormDataSchema(units, t);

const runningPaceFormDataSchema = createRunningPaceFormDataSchema(BASE_UNITS);
const oneRepMaxFormDataSchema = createOneRepMaxFormDataSchema(BASE_UNITS);
const caloriesBurnedFormDataSchema = createCaloriesBurnedFormDataSchema(BASE_UNITS);

// Expected behavior is based on what each calculator needs for a meaningful result.

describe('oneRepMaxFormDataSchema', () => {
	const schema = oneRepMaxFormDataSchema;
	const base = { weight: 100, reps: 5 };

	it('accepts valid input', () => {
		expect(schema.parse(base)).toEqual(base);
	});

	itRejectsMissingFields(schema, base);

	itRejectsNegativeFields(schema, base, ['weight', 'reps']);

	it.each([
		['weight', 0.01, 0, 'Weight lifted must be greater than 0.00 kg'],
		['weight', 1000, 1000.01, 'Weight lifted cannot be greater than 1,000.00 kg'],
		['reps', 1, 0, 'Reps must be at least 1'],
		['reps', 20, 21, 'Reps cannot be greater than 20'],
	])('accepts %s of %d and rejects %d', (field, limit, beyond, message) => {
		expect(schema.safeParse({ ...base, [field]: limit }).success).toBe(true);

		const result = schema.safeParse({ ...base, [field]: beyond });

		expect(issueFields(result)).toEqual([field]);
		expect(issueMessages(result)).toEqual([message]);
	});

	it('rejects reps that are not a whole number', () => {
		const result = schema.safeParse({ ...base, reps: 2.5 });

		expect(issueFields(result)).toEqual(['reps']);
		expect(issueMessages(result)).toEqual(['Reps must be a whole number']);
	});

	it('coerces numeric strings', () => {
		expect(schema.parse({ weight: '100.5', reps: '5' })).toEqual({ weight: 100.5, reps: 5 });
	});

	// Python decimal: 1000 kg = 2204.6226 lb (shown rounded inwards); 2204.63 lb = 1000.0033 kg.
	it.each([
		['weight', 0.01, 0, 'Weight lifted must be greater than 0.00 lb'],
		['weight', 2204.62, 2204.63, 'Weight lifted cannot be greater than 2,204.62 lb'],
	])('shows the %s limit in lb: accepts %d and rejects %d', (field, limit, beyond, message) => {
		const lbSchema = createOneRepMaxFormDataSchema({ ...BASE_UNITS, weight: 'lb' });

		expect(lbSchema.safeParse({ ...base, [field]: limit }).success).toBe(true);

		const result = lbSchema.safeParse({ ...base, [field]: beyond });

		expect(issueFields(result)).toEqual([field]);
		expect(issueMessages(result)).toEqual([message]);
	});

	it('accepts the form value of the weight limit set from base units', () => {
		const units = { ...BASE_UNITS, weight: 'lb' } as const;
		const formData = formDataFromBaseUnits(
			{ weight: 1000, reps: 10 },
			{ weight: 'weight' },
			units
		);

		expect(createOneRepMaxFormDataSchema(units).safeParse(formData).success).toBe(true);
	});
});

describe('caloriesBurnedFormDataSchema', () => {
	const schema = caloriesBurnedFormDataSchema;
	const base = { activity: 'runningModerate', bodyWeight: 70, duration: 60 };

	it('accepts valid input', () => {
		expect(schema.parse(base)).toEqual(base);
	});

	itRejectsMissingFields(schema, base);

	itRejectsNegativeFields(schema, base, ['bodyWeight', 'duration']);

	it.each(['running', '', 'RunningModerate', 3])(
		'rejects the unknown activity %j',
		(activity) => {
			const result = schema.safeParse({ ...base, activity });

			expect(issueFields(result)).toEqual(['activity']);
			expect(issueMessages(result)).toEqual(['Choose an activity from the list']);
		}
	);

	it.each([
		['bodyWeight', 0.01, 0, 'Body weight must be greater than 0.00 kg'],
		['bodyWeight', 500, 500.01, 'Body weight cannot be greater than 500.00 kg'],
		['duration', 0.01, 0, 'Duration must be greater than 0'],
		['duration', 1440, 1440.01, 'Duration cannot be greater than 24 h'],
	])('accepts %s of %d and rejects %d', (field, limit, beyond, message) => {
		expect(schema.safeParse({ ...base, [field]: limit }).success).toBe(true);

		const result = schema.safeParse({ ...base, [field]: beyond });

		expect(issueFields(result)).toEqual([field]);
		expect(issueMessages(result)).toEqual([message]);
	});

	it('coerces numeric strings', () => {
		expect(schema.parse({ ...base, bodyWeight: '72.5', duration: '90' })).toEqual({
			...base,
			bodyWeight: 72.5,
			duration: 90,
		});
	});

	// Python decimal: 500 kg = 1102.3113 lb (shown rounded inwards); 1102.32 lb = 500.0039 kg.
	it.each([
		['bodyWeight', 0.01, 0, 'Body weight must be greater than 0.00 lb'],
		['bodyWeight', 1102.31, 1102.32, 'Body weight cannot be greater than 1,102.31 lb'],
	])('shows the %s limit in lb: accepts %d and rejects %d', (field, limit, beyond, message) => {
		const lbSchema = createCaloriesBurnedFormDataSchema({ ...BASE_UNITS, weight: 'lb' });

		expect(lbSchema.safeParse({ ...base, [field]: limit }).success).toBe(true);

		const result = lbSchema.safeParse({ ...base, [field]: beyond });

		expect(issueFields(result)).toEqual([field]);
		expect(issueMessages(result)).toEqual([message]);
	});

	it('accepts the form value of the body weight limit set from base units', () => {
		const units = { ...BASE_UNITS, weight: 'lb' } as const;
		const formData = formDataFromBaseUnits(
			{ ...base, bodyWeight: 500 },
			{ bodyWeight: 'weight' },
			units
		);

		expect(createCaloriesBurnedFormDataSchema(units).safeParse(formData).success).toBe(true);
	});
});

describe('heartRateZonesFormDataSchema', () => {
	const schema = heartRateZonesFormDataSchema;
	const base = { age: 40 };
	const full = { age: 40, restingHeartRate: 60, maxHeartRate: 185 };

	it('accepts valid input with and without the optional fields', () => {
		expect(schema.parse(base)).toEqual(base);
		expect(schema.parse(full)).toEqual(full);
	});

	itRejectsMissingFields(schema, base);

	itRejectsNegativeFields(schema, full, ['age', 'restingHeartRate', 'maxHeartRate']);

	it.each([undefined, '', null])('treats optional heart rates of %j as none', (value) => {
		const result = schema.safeParse({ age: 40, restingHeartRate: value, maxHeartRate: value });

		expect(result.success).toBe(true);
		expect(result.success && result.data.restingHeartRate).toBeUndefined();
		expect(result.success && result.data.maxHeartRate).toBeUndefined();
	});

	it.each([
		['age', 18, 17, 'Age must be at least 18'],
		['age', 100, 101, 'Age cannot be greater than 100'],
		['restingHeartRate', 30, 29, 'Resting heart rate must be at least 30 bpm'],
		['restingHeartRate', 120, 121, 'Resting heart rate cannot be greater than 120 bpm'],
		['maxHeartRate', 230, 231, 'Maximum heart rate cannot be greater than 230 bpm'],
	])('accepts %s of %d and rejects %d', (field, limit, beyond, message) => {
		const input = { age: 40, restingHeartRate: 60, maxHeartRate: 200 };

		expect(schema.safeParse({ ...input, [field]: limit }).success).toBe(true);

		const result = schema.safeParse({ ...input, [field]: beyond });

		expect(issueFields(result)).toEqual([field]);
		expect(issueMessages(result)).toEqual([message]);
	});

	it('accepts a measured maximum of 100 bpm and rejects 99 bpm', () => {
		expect(schema.safeParse({ age: 40, maxHeartRate: 100 }).success).toBe(true);

		const result = schema.safeParse({ age: 40, maxHeartRate: 99 });

		expect(issueFields(result)).toEqual(['maxHeartRate']);
		expect(issueMessages(result)).toEqual(['Maximum heart rate must be at least 100 bpm']);
	});

	it.each([
		['age', 40.5, 'Age must be a whole number'],
		['restingHeartRate', 60.5, 'Resting heart rate must be a whole number'],
		['maxHeartRate', 185.5, 'Maximum heart rate must be a whole number'],
	])('rejects a %s that is not a whole number', (field, value, message) => {
		const result = schema.safeParse({ ...full, [field]: value });

		expect(issueFields(result)).toEqual([field]);
		expect(issueMessages(result)).toEqual([message]);
	});

	it.each([
		[110, 'Resting heart rate must be lower than the maximum heart rate (110 bpm)'],
		[105, 'Resting heart rate must be lower than the maximum heart rate (105 bpm)'],
	])('rejects a resting heart rate of 110 bpm with a measured maximum of %d', (max, message) => {
		const result = schema.safeParse({ age: 40, restingHeartRate: 110, maxHeartRate: max });

		expect(issueFields(result)).toEqual(['restingHeartRate']);
		expect(issueMessages(result)).toEqual([message]);
	});

	it('accepts a resting heart rate 1 bpm below the measured maximum', () => {
		expect(
			schema.safeParse({ age: 40, restingHeartRate: 109, maxHeartRate: 110 }).success
		).toBe(true);
	});

	// The lowest estimate (age 100) is 138 bpm, above the highest resting heart rate (120 bpm).
	it('accepts the highest resting heart rate with the lowest estimated maximum', () => {
		expect(schema.safeParse({ age: 100, restingHeartRate: 120 }).success).toBe(true);
	});

	it.each([
		[{ age: 40, restingHeartRate: 121, maxHeartRate: 110 }, ['restingHeartRate']],
		[{ age: 40, restingHeartRate: 110, maxHeartRate: 99 }, ['maxHeartRate']],
		[{ age: 40, restingHeartRate: 110, maxHeartRate: 109.5 }, ['maxHeartRate']],
	])('adds no cross-field issue when a field already failed: %j', (input, fields) => {
		expect(issueFields(schema.safeParse(input))).toEqual(fields);
	});

	// Zod 3.22 z.preprocess skips its inner schema once any earlier field has an issue.
	it.fails('BUG: reports an invalid resting heart rate together with an invalid age', () => {
		const result = schema.safeParse({ age: 17, restingHeartRate: 121 });

		expect(issueFields(result)).toEqual(['age', 'restingHeartRate']);
	});

	it('coerces numeric strings', () => {
		expect(schema.parse({ age: '40', restingHeartRate: '60', maxHeartRate: '185' })).toEqual(
			full
		);
	});
});

// Expected values: /tmp/running_pace.py (Python decimal, 1 mi = 1.609344 km).
describe('runningPaceFormDataSchema', () => {
	const schema = runningPaceFormDataSchema;
	const schemaIn = (units: Partial<typeof BASE_UNITS>) =>
		createRunningPaceFormDataSchema({ ...BASE_UNITS, ...units });

	const bases = {
		pace: { solveFor: 'pace', distance: 10, time: 50 },
		time: { solveFor: 'time', distance: 5, pace: 5.5 },
		distance: { solveFor: 'distance', time: 60, pace: 4 },
	} as const;

	const givenFields = {
		pace: ['distance', 'time'],
		time: ['distance', 'pace'],
		distance: ['time', 'pace'],
	} as const;

	const fieldNames = { distance: 'Distance', time: 'Time', pace: 'Pace' };

	describe.each(['pace', 'time', 'distance'] as const)('solving for %s', (solveFor) => {
		const base = bases[solveFor];

		it('accepts valid input and outputs the solved field as null', () => {
			expect(schema.parse(base)).toEqual({
				distance: null,
				time: null,
				pace: null,
				...base,
				[solveFor]: null,
			});
		});

		it.each([undefined, '', null, -1, 1e9, 'abc'])(
			'ignores a hidden value of %s in the solved field',
			(value) => {
				const result = schema.safeParse({ ...base, [solveFor]: value });

				expect(result.success).toBe(true);
				expect(result.success && result.data[solveFor]).toBeNull();
			}
		);

		it.each(givenFields[solveFor])('requires the given %s', (field) => {
			for (const value of [undefined, '', null]) {
				const result = schema.safeParse({ ...base, [field]: value });

				expect(issueFields(result)).toEqual([field]);
				expect(issueMessages(result)).toEqual([`${fieldNames[field]} is required`]);
			}
		});

		it('reports both given fields when both are invalid', () => {
			const [first, second] = givenFields[solveFor];
			const result = schema.safeParse({ ...base, [first]: 0, [second]: 'abc' });

			expect(issueFields(result)).toEqual([first, second]);
		});
	});

	it('shows the given-field limit messages in base units', () => {
		expect(issueMessages(schema.safeParse({ ...bases.pace, distance: 0 }))).toEqual([
			'Distance must be greater than 0.00 km',
		]);
		expect(issueMessages(schema.safeParse({ ...bases.pace, time: 0 }))).toEqual([
			'Time must be greater than 0',
		]);
		expect(issueMessages(schema.safeParse({ ...bases.time, pace: 0.99 }))).toEqual([
			'Pace cannot be lower than 1.00 min/km',
		]);
		expect(
			issueMessages(schema.safeParse({ ...bases.time, distance: 1, pace: 30.01 }))
		).toEqual(['Pace cannot be greater than 30.00 min/km']);
		expect(issueMessages(schema.safeParse({ ...bases.distance, time: 1440.01 }))).toEqual([
			'Time cannot be greater than 24 h',
		]);
	});

	it('accepts given values at the limits in base units', () => {
		expect(schema.safeParse({ solveFor: 'time', distance: 500, pace: 1 }).success).toBe(true);
		expect(schema.safeParse({ solveFor: 'time', distance: 1, pace: 30 }).success).toBe(true);
		expect(schema.safeParse({ solveFor: 'distance', time: 1440, pace: 30 }).success).toBe(true);
		expect(
			issueMessages(schema.safeParse({ solveFor: 'time', distance: 500.01, pace: 1 }))
		).toEqual(['Distance cannot be greater than 500.00 km']);
	});

	// 310.68 mi = 499.991 km, 310.69 mi = 500.007 km.
	it('accepts a given distance at the limit in miles', () => {
		const s = schemaIn({ runningDistance: 'mi' });
		const input = { solveFor: 'time', pace: 1 };

		expect(s.safeParse({ ...input, distance: 310.68 }).success).toBe(true);
		expect(issueMessages(s.safeParse({ ...input, distance: 310.69 }))).toEqual([
			'Distance cannot be greater than 310.68 mi',
		]);
	});

	// 1.61 min/mi = 1.000408 min/km, 1.60 = 0.994194; 48.28 = 29.999801, 48.29 = 30.006015.
	it('accepts a given pace at the limits in min/mi', () => {
		const s = schemaIn({ pace: 'minmi' });
		const input = { solveFor: 'time', distance: 1 };

		expect(s.safeParse({ ...input, pace: 1.61 }).success).toBe(true);
		expect(issueMessages(s.safeParse({ ...input, pace: 1.6 }))).toEqual([
			'Pace cannot be lower than 1.61 min/mi',
		]);
		expect(s.safeParse({ ...input, pace: 48.28 }).success).toBe(true);
		expect(issueMessages(s.safeParse({ ...input, pace: 48.29 }))).toEqual([
			'Pace cannot be greater than 48.28 min/mi',
		]);
	});

	describe('the solved value', () => {
		// 50 min / 50 km = 1 min/km; 49.99 / 50 = 0.9998.
		it.each([
			['minkm', '1.00 min/km'],
			['minmi', '1.61 min/mi'],
		] as const)('rejects a pace faster than the limit in %s', (pace, shown) => {
			const input = { solveFor: 'pace', distance: 50 };

			expect(schemaIn({ pace }).safeParse({ ...input, time: 50 }).success).toBe(true);

			const result = schemaIn({ pace }).safeParse({ ...input, time: 49.99 });

			expect(issueFields(result)).toEqual(['solveFor']);
			expect(issueMessages(result)).toEqual([
				`The resulting pace would be faster than ${shown}`,
			]);
		});

		// 1,440 min / 48 km = 30 min/km; 1,440 / 47.99 = 30.006251.
		it.each([
			['minkm', '30.00 min/km'],
			['minmi', '48.28 min/mi'],
		] as const)('rejects a pace slower than the limit in %s', (pace, shown) => {
			const input = { solveFor: 'pace', time: 1440 };

			expect(schemaIn({ pace }).safeParse({ ...input, distance: 48 }).success).toBe(true);

			const result = schemaIn({ pace }).safeParse({ ...input, distance: 47.99 });

			expect(issueFields(result)).toEqual(['solveFor']);
			expect(issueMessages(result)).toEqual([
				`The resulting pace would be slower than ${shown}`,
			]);
		});

		// 1,440 min / 2.88 min/km = 500 km; 1,440 / 2.87 = 501.742.
		it.each([
			['km', '500.00 km'],
			['mi', '310.68 mi'],
		] as const)(
			'accepts a distance at its limit and rejects more in %s',
			(runningDistance, shown) => {
				const input = { solveFor: 'distance', time: 1440 };

				expect(
					schemaIn({ runningDistance }).safeParse({ ...input, pace: 2.88 }).success
				).toBe(true);

				const result = schemaIn({ runningDistance }).safeParse({ ...input, pace: 2.87 });

				expect(issueFields(result)).toEqual(['solveFor']);
				expect(issueMessages(result)).toEqual([
					`The resulting distance would exceed ${shown}`,
				]);
			}
		);

		// 500 km × 2.88 min/km = 1,440 min; × 2.89 = 1,445.
		it('accepts a time of 24 h and rejects more', () => {
			const input = { solveFor: 'time', distance: 500 };

			expect(schema.safeParse({ ...input, pace: 2.88 }).success).toBe(true);

			const result = schema.safeParse({ ...input, pace: 2.89 });

			expect(issueFields(result)).toEqual(['solveFor']);
			expect(issueMessages(result)).toEqual(['The resulting time would exceed 24 h']);
		});

		it('is not checked when a given field already failed', () => {
			const result = schema.safeParse({ solveFor: 'pace', distance: 500.01, time: 1 });

			expect(issueFields(result)).toEqual(['distance']);
		});
	});

	it('accepts imported values at the limits in every distance and pace unit', () => {
		const unitFields = { distance: 'runningDistance', pace: 'pace' } as const;
		const storedValues = [
			{ solveFor: 'time', distance: 500, time: null, pace: 1 },
			{ solveFor: 'time', distance: 48, time: null, pace: 30 },
		];

		for (const runningDistance of ['km', 'mi'] as const) {
			for (const pace of ['minkm', 'minmi'] as const) {
				const units = { ...BASE_UNITS, runningDistance, pace };

				for (const stored of storedValues) {
					expect(
						schemaIn(units).safeParse(formDataFromBaseUnits(stored, unitFields, units))
							.success
					).toBe(true);
				}
			}
		}
	});

	it('rejects an unknown solveFor with one issue', () => {
		const result = schema.safeParse({ ...bases.pace, solveFor: 'speed' });

		expect(issueFields(result)).toEqual(['solveFor']);
		expect(issueMessages(result)).toEqual(['Solve for must be pace, time or distance']);
	});

	it('coerces numeric strings', () => {
		expect(schema.parse({ solveFor: 'pace', distance: '10', time: '50' })).toEqual({
			solveFor: 'pace',
			distance: 10,
			time: 50,
			pace: null,
		});
	});
});
