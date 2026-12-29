import { fitnessActivities, runningPaceSolveForOptions } from '@/constants/data';
import { calculateRunningPace, estimateMaxHeartRate } from '@/lib/calculatorFns/fitness';
import { UNIT_LIMIT_TOLERANCE, UnitPreferences } from '@/lib/units';
import { FitnessActivity, formatHeartRate } from '@/lib/utils';
import { z } from 'zod';
import {
	createUnitLimits,
	emptyToUndefined,
	greaterThanZeroNumberFieldSchema,
	isEmptyValue,
	numberFieldSchema,
	unitNumberFieldSchema,
	ValidationTranslator,
} from './shared';

type RunningPaceSolveFor = (typeof runningPaceSolveForOptions)[number]['value'];

// Base units: km, minutes and min/km.
const RUNNING_PACE_LIMITS = {
	distance: { max: 500 },
	time: { max: 1440 },
	pace: { min: 1, max: 30 },
} as const;

export const createRunningPaceFormDataSchema = (
	units: UnitPreferences,
	t: ValidationTranslator
) => {
	const distanceLimits = createUnitLimits('runningDistance', units.runningDistance);
	const paceLimits = createUnitLimits('pace', units.pace);
	const names = {
		distance: t('runningPace.fields.distance'),
		time: t('runningPace.fields.time'),
		pace: t('runningPace.fields.pace'),
	};

	const fields = {
		distance: {
			schema: unitNumberFieldSchema(
				t,
				names.distance,
				'runningDistance',
				units.runningDistance,
				{ min: 0, minExclusive: true, max: RUNNING_PACE_LIMITS.distance.max }
			),
			toBase: distanceLimits.toBase,
		},
		time: {
			schema: numberFieldSchema(t, names.time)
				.gt(0, { message: t('generic.greaterThan', { field: names.time, limit: '0' }) })
				.max(RUNNING_PACE_LIMITS.time.max, {
					message: t('generic.max', { field: names.time, limit: '24 h' }),
				}),
			toBase: (value: number) => value,
		},
		pace: {
			schema: unitNumberFieldSchema(
				t,
				names.pace,
				'pace',
				units.pace,
				RUNNING_PACE_LIMITS.pace
			),
			toBase: paceLimits.toBase,
		},
	} as const;

	const exceedsMax = (value: number, max: number) => value > max + UNIT_LIMIT_TOLERANCE * max;
	const belowMin = (value: number, min: number) => value < min - UNIT_LIMIT_TOLERANCE * min;

	const getSolvedLimitMessage = (field: RunningPaceSolveFor, value: number) => {
		switch (field) {
			case 'distance':
				return exceedsMax(value, RUNNING_PACE_LIMITS.distance.max)
					? t('runningPace.resultingDistance', {
							limit: distanceLimits.formatShownMax(RUNNING_PACE_LIMITS.distance.max),
						})
					: null;
			case 'time':
				return exceedsMax(value, RUNNING_PACE_LIMITS.time.max)
					? t('runningPace.resultingTime', { limit: '24 h' })
					: null;
			case 'pace':
				if (belowMin(value, RUNNING_PACE_LIMITS.pace.min)) {
					return t('runningPace.resultingPaceFaster', {
						limit: paceLimits.formatShownMin(RUNNING_PACE_LIMITS.pace.min),
					});
				}

				return exceedsMax(value, RUNNING_PACE_LIMITS.pace.max)
					? t('runningPace.resultingPaceSlower', {
							limit: paceLimits.formatShownMax(RUNNING_PACE_LIMITS.pace.max),
						})
					: null;
		}
	};

	const solveForValues = runningPaceSolveForOptions.map((o) => o.value) as [
		RunningPaceSolveFor,
		...RunningPaceSolveFor[],
	];

	return (
		z
			.object({
				solveFor: z.enum(solveForValues, {
					errorMap: () => ({ message: t('runningPace.invalidSolveFor') }),
				}),
				// Checked below, only when given: the solved field may hold any hidden form value.
				distance: z.unknown(),
				time: z.unknown(),
				pace: z.unknown(),
			})
			.superRefine((data, ctx) => {
				const { solveFor } = data;

				// Zod runs this even when solveFor failed its own check.
				if (!solveForValues.includes(solveFor)) return;

				const baseValues = { distance: null, time: null, pace: null } as Record<
					RunningPaceSolveFor,
					number | null
				>;
				let isValid = true;

				// In form order, so issues are listed as the inputs appear.
				for (const field of Object.keys(fields) as RunningPaceSolveFor[]) {
					if (field === solveFor) continue;

					const { schema, toBase } = fields[field];
					const value = data[field];
					const result = isEmptyValue(value) ? null : schema.safeParse(value);

					if (!result?.success) {
						isValid = false;
						ctx.addIssue({
							code: z.ZodIssueCode.custom,
							path: [field],
							message:
								result?.error.issues[0].message ??
								t('generic.required', { field: names[field] }),
						});
						continue;
					}

					baseValues[field] = toBase(result.data);
				}

				if (!isValid) return;

				const solved = calculateRunningPace({ solveFor, ...baseValues })[solveFor];
				const message = getSolvedLimitMessage(solveFor, solved);

				if (message) {
					ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['solveFor'], message });
				}
			})
			// Saved calculations store the solved field as null.
			.transform(({ solveFor, ...values }) => {
				const toNumber = (field: RunningPaceSolveFor) =>
					field === solveFor ? null : Number(values[field]);

				return {
					solveFor,
					distance: toNumber('distance'),
					time: toNumber('time'),
					pace: toNumber('pace'),
				};
			})
	);
};

export const createOneRepMaxFormDataSchema = (units: UnitPreferences, t: ValidationTranslator) => {
	const reps = t('oneRepMax.fields.reps');

	return z.object({
		weight: unitNumberFieldSchema(t, t('oneRepMax.fields.weight'), 'weight', units.weight, {
			min: 0,
			minExclusive: true,
			max: 1000,
		}),
		reps: numberFieldSchema(t, reps)
			.int({ message: t('generic.wholeNumber', { field: reps }) })
			.min(1, { message: t('generic.atLeast', { field: reps, limit: '1' }) })
			.max(20, { message: t('generic.max', { field: reps, limit: '20' }) }),
	});
};

const HEART_RATE_ZONES_LIMITS = {
	age: { min: 18, max: 100 },
	restingHeartRate: { min: 30, max: 120 },
	maxHeartRate: { min: 100, max: 230 },
} as const;

const wholeNumberWithinFieldSchema = (
	t: ValidationTranslator,
	field: string,
	{ min, max }: { min: number; max: number },
	unit = ''
) =>
	numberFieldSchema(t, field)
		.int({ message: t('generic.wholeNumber', { field }) })
		.min(min, { message: t('generic.atLeast', { field, limit: `${min}${unit}` }) })
		.max(max, { message: t('generic.max', { field, limit: `${max}${unit}` }) });

const isWholeNumberWithin = (
	value: unknown,
	{ min, max }: { min: number; max: number }
): value is number =>
	typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;

export const createHeartRateZonesFormDataSchema = (t: ValidationTranslator) =>
	z
		.object({
			age: wholeNumberWithinFieldSchema(
				t,
				t('heartRateZones.fields.age'),
				HEART_RATE_ZONES_LIMITS.age
			),
			// Nullish to match Prisma's optional fields; empty input means none.
			restingHeartRate: z.preprocess(
				emptyToUndefined,
				wholeNumberWithinFieldSchema(
					t,
					t('heartRateZones.fields.restingHeartRate'),
					HEART_RATE_ZONES_LIMITS.restingHeartRate,
					' bpm'
				).nullish()
			),
			maxHeartRate: z.preprocess(
				emptyToUndefined,
				wholeNumberWithinFieldSchema(
					t,
					t('heartRateZones.fields.maxHeartRate'),
					HEART_RATE_ZONES_LIMITS.maxHeartRate,
					' bpm'
				).nullish()
			),
		})
		.superRefine(({ age, restingHeartRate, maxHeartRate }, ctx) => {
			// Zod runs this even when a field failed its own checks; avoid duplicate issues.
			if (!isWholeNumberWithin(restingHeartRate, HEART_RATE_ZONES_LIMITS.restingHeartRate)) {
				return;
			}

			let maxHeartRateUsed: number;

			if (maxHeartRate != null) {
				if (!isWholeNumberWithin(maxHeartRate, HEART_RATE_ZONES_LIMITS.maxHeartRate))
					return;

				maxHeartRateUsed = maxHeartRate;
			} else {
				if (!isWholeNumberWithin(age, HEART_RATE_ZONES_LIMITS.age)) return;

				maxHeartRateUsed = estimateMaxHeartRate(age);
			}

			if (restingHeartRate >= maxHeartRateUsed) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					path: ['restingHeartRate'],
					message: t('heartRateZones.restingNotBelowMax', {
						maxHeartRate: formatHeartRate(maxHeartRateUsed),
					}),
				});
			}
		});

export const createCaloriesBurnedFormDataSchema = (
	units: UnitPreferences,
	t: ValidationTranslator
) => {
	const duration = t('caloriesBurned.fields.duration');

	return z.object({
		activity: z.enum(
			fitnessActivities.map((a) => a.value) as [FitnessActivity, ...FitnessActivity[]],
			{ errorMap: () => ({ message: t('caloriesBurned.invalidActivity') }) }
		),
		bodyWeight: unitNumberFieldSchema(
			t,
			t('caloriesBurned.fields.bodyWeight'),
			'weight',
			units.weight,
			{ min: 0, minExclusive: true, max: 500 }
		),
		duration: greaterThanZeroNumberFieldSchema(t, duration).max(1440, {
			message: t('generic.max', { field: duration, limit: '24 h' }),
		}),
	});
};
