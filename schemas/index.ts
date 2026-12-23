import {
	currencies,
	descentInputOptions,
	descentSolveForOptions,
	fitnessActivities,
	fuelTypes,
	locales,
	runningPaceSolveForOptions,
	stationTypes,
	themes,
	timeSpeedDistanceSolveForOptions,
	variationDirections,
	windTypes,
} from '@/constants/data';
import type { Messages } from '@/i18n/messages';
import {
	calculateCloudBase,
	calculateDescentPlanning,
	calculateMach,
	calculateRunningPace,
	calculateTimeSpeedDistance,
	calculateWeightAndBalance,
	estimateMaxHeartRate,
} from '@/lib/calculatorFns';
import {
	formatUnitValue,
	fromBaseUnit,
	getUnitFractionDigits,
	getUnitOptions,
	signedAngleDifference,
	toBaseUnit,
	toRadians,
	UNIT_LIMIT_TOLERANCE,
	UnitContext,
	UnitPreferences,
	UnitQuantity,
	UnitValue,
} from '@/lib/units';
import { FitnessActivity, formatHeartRate, FuelType, getFuelDensity } from '@/lib/utils';
import type { createTranslator } from 'next-intl';
import { z } from 'zod';

// The same type as useTranslations('validation') returns.
export type ValidationTranslator = ReturnType<typeof createTranslator<Messages, 'validation'>>;

export const createCalculationNameStringSchema = (t: ValidationTranslator) => {
	const field = t('calculationName.fields.name');

	return z
		.string({
			required_error: t('generic.required', { field }),
			invalid_type_error: t('generic.notString', { field }),
		})
		.trim()
		.min(1, {
			message: t('calculationName.empty'),
		})
		.max(30, {
			message: t('generic.tooLong', { field, max: '30' }),
		});
};

export const createCalculationNameFormDataSchema = (t: ValidationTranslator) =>
	z.object({
		name: createCalculationNameStringSchema(t),
	});

// field is the translated field name, inserted into the generic messages.
const numberFieldSchema = (t: ValidationTranslator, field: string) => {
	return z.coerce
		.number({
			required_error: t('generic.required', { field }),
			invalid_type_error: t('generic.notNumber', { field }),
		})
		.finite({
			message: t('generic.notFinite', { field }),
		});
};

const positiveNumberFieldSchema = (t: ValidationTranslator, field: string) => {
	return numberFieldSchema(t, field).min(0, {
		message: t('generic.negative', { field }),
	});
};

const positiveIntegerFieldSchema = (t: ValidationTranslator, field: string) => {
	return z.coerce
		.number({
			required_error: t('generic.required', { field }),
			invalid_type_error: t('generic.notNumber', { field }),
		})
		.int({
			message: t('generic.wholeNumber', { field }),
		})
		.min(0, {
			message: t('generic.negative', { field }),
		});
};

const greaterThanZeroNumberFieldSchema = (t: ValidationTranslator, field: string) => {
	return numberFieldSchema(t, field).gt(0, {
		message: t('generic.greaterThan', { field, limit: '0' }),
	});
};

const positiveNumberFieldSchemaWithMax = (t: ValidationTranslator, field: string, max: number) => {
	return positiveNumberFieldSchema(t, field).max(max, {
		message: t('generic.max', { field, limit: String(max) }),
	});
};

// Limits are in base units and checked in base units, so the form and the API agree.
const createUnitLimits = (
	quantity: UnitQuantity,
	unit: string,
	{ context, symbolSuffix = '' }: { context?: UnitContext; symbolSuffix?: string } = {}
) => {
	const digits = getUnitFractionDigits(quantity, unit);
	const step = 10 ** -digits;

	// Relative, so values stripped of float noise on import (12 significant digits) still pass.
	const tolerance = (limit: number) => UNIT_LIMIT_TOLERANCE * Math.max(1, Math.abs(limit));
	const toBase = (value: number) => toBaseUnit(value, quantity, unit, context);
	const isAtLeast = (limit: number) => (value: number) =>
		toBase(value) >= limit - tolerance(limit);
	const isAtMost = (limit: number) => (value: number) =>
		toBase(value) <= limit + tolerance(limit);
	const round = (value: number) => Number(value.toFixed(digits)) || 0;

	// Shown limits are rounded inwards, so every value up to the shown limit passes.
	const formatShownLimit = (
		limit: number,
		isWithinLimit: (value: number) => boolean,
		inward: number
	) => {
		const nearest = round(fromBaseUnit(limit, quantity, unit, context));
		const shown = isWithinLimit(nearest) ? nearest : round(nearest + inward);

		return `${formatUnitValue(shown, quantity, unit)}${symbolSuffix}`;
	};

	return {
		toBase,
		tolerance,
		isAtLeast,
		isAtMost,
		formatShownMin: (min: number) => formatShownLimit(min, isAtLeast(min), step),
		formatShownMax: (max: number) => formatShownLimit(max, isAtMost(max), -step),
	};
};

export const unitNumberFieldSchema = (
	t: ValidationTranslator,
	field: string,
	quantity: UnitQuantity,
	unit: string,
	limits: { min?: number; max?: number; minExclusive?: boolean }
) => {
	const { min, max, minExclusive } = limits;
	const { toBase, tolerance, isAtLeast, isAtMost, formatShownMin, formatShownMax } =
		createUnitLimits(quantity, unit);

	let schema: z.ZodType<number, z.ZodTypeDef, number> = numberFieldSchema(t, field);

	if (min !== undefined) {
		const limit = formatShownMin(min);

		schema = minExclusive
			? schema.refine((value) => toBase(value) > min + tolerance(min), {
					message: t('generic.greaterThan', { field, limit }),
				})
			: schema.refine(isAtLeast(min), {
					message: t('generic.min', { field, limit }),
				});
	}

	if (max !== undefined) {
		schema = schema.refine(isAtMost(max), {
			message: t('generic.max', { field, limit: formatShownMax(max) }),
		});
	}

	return schema;
};

export const createMarkupFormDataSchema = (t: ValidationTranslator) =>
	z.object({
		cost: positiveNumberFieldSchema(t, t('markup.fields.cost')),
		salesPrice: positiveNumberFieldSchema(t, t('markup.fields.salesPrice')),
	});

export const createBreakEvenPointFormDataSchema = (t: ValidationTranslator) =>
	z
		.object({
			fixedCosts: positiveNumberFieldSchema(t, t('breakEvenPoint.fields.fixedCosts')),
			variableCostPerUnit: positiveNumberFieldSchema(
				t,
				t('breakEvenPoint.fields.variableCostPerUnit')
			),
			pricePerUnit: positiveNumberFieldSchema(t, t('breakEvenPoint.fields.pricePerUnit')),
		})
		.superRefine((data, ctx) => {
			if (data.pricePerUnit <= data.variableCostPerUnit) {
				ctx.addIssue({
					message: t('breakEvenPoint.priceNotAboveVariableCost'),
					code: z.ZodIssueCode.custom,
					path: ['pricePerUnit'],
				});
			}
		});

export const createInvestmentTimeFormDataSchema = (t: ValidationTranslator) =>
	z
		.object({
			startingBalance: positiveNumberFieldSchema(
				t,
				t('investmentTime.fields.startingBalance')
			),
			endingBalance: positiveNumberFieldSchema(t, t('investmentTime.fields.endingBalance')),
			annualInterestRate: positiveNumberFieldSchema(
				t,
				t('investmentTime.fields.annualInterestRate')
			),
		})
		.superRefine((data, ctx) => {
			if (
				data.startingBalance >= data.endingBalance &&
				data.endingBalance > 0 &&
				data.startingBalance > 0
			) {
				ctx.addIssue({
					message: t('investmentTime.endingNotAboveStarting'),
					code: z.ZodIssueCode.custom,
					path: ['endingBalance'],
				});
				ctx.addIssue({
					message: t('investmentTime.startingNotBelowEnding'),
					code: z.ZodIssueCode.custom,
					path: ['startingBalance'],
				});
			}
		});

export const createPresentValueFormDataSchema = (t: ValidationTranslator) =>
	z.object({
		startingBalance: positiveNumberFieldSchema(t, t('presentValue.fields.startingBalance')),
		duration: positiveNumberFieldSchemaWithMax(t, t('presentValue.fields.duration'), 200),
		durationMultiplier: positiveNumberFieldSchema(
			t,
			t('presentValue.fields.durationMultiplier')
		),
		discountRate: positiveNumberFieldSchema(t, t('presentValue.fields.discountRate')),
	});

export const createAnnualizedReturnFormDataSchema = (t: ValidationTranslator) => {
	const duration = t('annualizedReturn.fields.duration');

	return z.object({
		startingBalance: greaterThanZeroNumberFieldSchema(
			t,
			t('annualizedReturn.fields.startingBalance')
		),
		endingBalance: positiveNumberFieldSchema(t, t('annualizedReturn.fields.endingBalance')),
		duration: greaterThanZeroNumberFieldSchema(t, duration).max(200, {
			message: t('generic.max', { field: duration, limit: '200' }),
		}),
		durationMultiplier: greaterThanZeroNumberFieldSchema(
			t,
			t('annualizedReturn.fields.durationMultiplier')
		),
	});
};

export const createCompoundInterestFormDataSchema = (t: ValidationTranslator) => {
	const contributionMultiplier = t('compoundInterest.fields.contributionMultiplier');

	return z.object({
		startingBalance: positiveNumberFieldSchema(t, t('compoundInterest.fields.startingBalance')),
		contribution: positiveNumberFieldSchema(t, t('compoundInterest.fields.contribution')),
		contributionMultiplier: z.coerce
			.number({
				required_error: t('generic.required', { field: contributionMultiplier }),
				invalid_type_error: t('generic.notNumber', { field: contributionMultiplier }),
			})
			.refine((value) => value === -1 || value === 1, {
				message: t('compoundInterest.invalidContributionMultiplier'),
			}),
		contributionFrequency: positiveNumberFieldSchema(
			t,
			t('compoundInterest.fields.contributionFrequency')
		),
		interestRate: positiveNumberFieldSchema(t, t('compoundInterest.fields.interestRate')),
		compoundFrequency: greaterThanZeroNumberFieldSchema(
			t,
			t('compoundInterest.fields.compoundFrequency')
		),
		duration: positiveNumberFieldSchemaWithMax(t, t('compoundInterest.fields.duration'), 200),
		durationMultiplier: positiveNumberFieldSchema(
			t,
			t('compoundInterest.fields.durationMultiplier')
		),
	});
};

export const createEventProbabilityFormDataSchema = (t: ValidationTranslator) => {
	const eventProbability = t('eventProbability.fields.eventProbabilityPercent');

	return z.object({
		eventProbabilityPercent: positiveNumberFieldSchema(t, eventProbability).max(100, {
			message: t('generic.max', { field: eventProbability, limit: '100' }),
		}),
		eventTries: positiveIntegerFieldSchema(t, t('eventProbability.fields.eventTries')),
	});
};

export const createPriceToEarningsRatioFormDataSchema = (t: ValidationTranslator) =>
	z.object({
		sharePrice: positiveNumberFieldSchema(t, t('priceToEarningsRatio.fields.sharePrice')),
		earningsPerShare: numberFieldSchema(t, t('priceToEarningsRatio.fields.earningsPerShare')),
	});

export const createDollarCostAverageFormDataSchema = (t: ValidationTranslator) =>
	z.object({
		initialInvestment: positiveNumberFieldSchema(
			t,
			t('dollarCostAverage.fields.initialInvestment')
		),
		sharePrice: greaterThanZeroNumberFieldSchema(t, t('dollarCostAverage.fields.sharePrice')),
		deposit: positiveNumberFieldSchema(t, t('dollarCostAverage.fields.deposit')),
		depositFrequency: greaterThanZeroNumberFieldSchema(
			t,
			t('dollarCostAverage.fields.depositFrequency')
		),
		interestRate: positiveNumberFieldSchema(t, t('dollarCostAverage.fields.interestRate')),
		compoundFrequency: greaterThanZeroNumberFieldSchema(
			t,
			t('dollarCostAverage.fields.compoundFrequency')
		),
		duration: positiveNumberFieldSchemaWithMax(t, t('dollarCostAverage.fields.duration'), 200),
		durationMultiplier: positiveNumberFieldSchema(
			t,
			t('dollarCostAverage.fields.durationMultiplier')
		),
	});

export const createEnterpriseValueFormDataSchema = (t: ValidationTranslator) =>
	z.object({
		sharePrice: positiveNumberFieldSchema(t, t('enterpriseValue.fields.sharePrice')),
		sharesOutstanding: positiveIntegerFieldSchema(
			t,
			t('enterpriseValue.fields.sharesOutstanding')
		),
		cash: positiveNumberFieldSchema(t, t('enterpriseValue.fields.cash')),
		debt: positiveNumberFieldSchema(t, t('enterpriseValue.fields.debt')),
	});

export const createLiquidationPriceFormDataSchema = (t: ValidationTranslator) =>
	z.object({
		entryPrice: greaterThanZeroNumberFieldSchema(t, t('liquidationPrice.fields.entryPrice')),
		leverageRatio: numberFieldSchema(t, t('liquidationPrice.fields.leverageRatio')).min(1, {
			message: t('liquidationPrice.leverageBelowOne'),
		}),
	});

export const createDividendYieldFormDataSchema = (t: ValidationTranslator) =>
	z.object({
		dividendAmount: positiveNumberFieldSchema(t, t('dividendYield.fields.dividendAmount')),
		distributionFrequency: positiveNumberFieldSchema(
			t,
			t('dividendYield.fields.distributionFrequency')
		),
		sharePrice: greaterThanZeroNumberFieldSchema(t, t('dividendYield.fields.sharePrice')),
	});

// North is 360, not 0.
export const headingFieldSchema = (t: ValidationTranslator, field: string) => {
	const message = t('generic.between', { field, min: '1', max: '360' });

	return numberFieldSchema(t, field).min(1, { message }).max(360, { message });
};

export const createCrosswindFormDataSchema = (units: UnitPreferences, t: ValidationTranslator) =>
	z
		.object({
			runwayHeading: headingFieldSchema(t, t('crosswind.fields.runwayHeading')),
			windDirection: headingFieldSchema(t, t('crosswind.fields.windDirection')),
			windSpeed: unitNumberFieldSchema(
				t,
				t('crosswind.fields.windSpeed'),
				'speed',
				units.speed,
				{ min: 0, max: 200 }
			),
			// Nullish to match Prisma's optional field; empty input means no gust.
			gustSpeed: z.preprocess(
				(value) => (value === '' || value === null ? undefined : value),
				unitNumberFieldSchema(t, t('crosswind.fields.gustSpeed'), 'speed', units.speed, {
					min: 0,
					max: 200,
				}).nullish()
			),
		})
		.superRefine((data, ctx) => {
			if (data.gustSpeed != null && data.gustSpeed <= data.windSpeed) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					path: ['gustSpeed'],
					message: t('crosswind.gustNotAboveWind'),
				});
			}
		});

const GROUNDSPEED_TOLERANCE = 1e-9;

export const createWindTriangleFormDataSchema = (units: UnitPreferences, t: ValidationTranslator) =>
	z
		.object({
			trueCourse: headingFieldSchema(t, t('windTriangle.fields.trueCourse')),
			trueAirspeed: unitNumberFieldSchema(
				t,
				t('windTriangle.fields.trueAirspeed'),
				'speed',
				units.speed,
				{ min: 0, minExclusive: true, max: 600 }
			),
			windDirection: headingFieldSchema(t, t('windTriangle.fields.windDirection')),
			windSpeed: unitNumberFieldSchema(
				t,
				t('windTriangle.fields.windSpeed'),
				'speed',
				units.speed,
				{ min: 0, max: 200 }
			),
		})
		.superRefine((data, ctx) => {
			const { trueCourse, trueAirspeed, windDirection, windSpeed } = data;

			// Zod runs this even when a field failed its own checks; avoid duplicate issues.
			if (!(trueAirspeed > 0) || !(windSpeed >= 0)) return;

			// Both speeds are in the same unit, so these checks hold in any unit.
			const windAngle = toRadians(signedAngleDifference(windDirection, trueCourse));
			const crosswind = windSpeed * Math.sin(windAngle);

			if (Math.abs(crosswind) > trueAirspeed) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					path: ['windSpeed'],
					message: t('windTriangle.crosswindExceedsTrueAirspeed'),
				});

				return;
			}

			const groundspeed =
				Math.sqrt(trueAirspeed ** 2 - crosswind ** 2) - windSpeed * Math.cos(windAngle);

			if (groundspeed <= trueAirspeed * GROUNDSPEED_TOLERANCE) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					path: ['windSpeed'],
					message: t('windTriangle.groundspeedNotPositive'),
				});
			}
		});

export const createDensityAltitudeFormDataSchema = (
	units: UnitPreferences,
	t: ValidationTranslator
) =>
	z.object({
		fieldElevation: unitNumberFieldSchema(
			t,
			t('densityAltitude.fields.fieldElevation'),
			'altitude',
			units.altitude,
			{ min: -1500, max: 20000 }
		),
		qnh: unitNumberFieldSchema(t, t('densityAltitude.fields.qnh'), 'pressure', units.pressure, {
			min: 900,
			max: 1100,
		}),
		outsideAirTemperature: unitNumberFieldSchema(
			t,
			t('densityAltitude.fields.outsideAirTemperature'),
			'temperature',
			units.temperature,
			{ min: -60, max: 60 }
		),
	});

const TAS_CALIBRATED_AIRSPEED_LIMITS = { min: 0, minExclusive: true, max: 400 };
const TAS_PRESSURE_ALTITUDE_LIMITS = { min: -1500, max: 36000 };

export const createTrueAirspeedFormDataSchema = (units: UnitPreferences, t: ValidationTranslator) =>
	z
		.object({
			calibratedAirspeed: unitNumberFieldSchema(
				t,
				t('trueAirspeed.fields.calibratedAirspeed'),
				'speed',
				units.speed,
				TAS_CALIBRATED_AIRSPEED_LIMITS
			),
			pressureAltitude: unitNumberFieldSchema(
				t,
				t('trueAirspeed.fields.pressureAltitude'),
				'altitude',
				units.altitude,
				TAS_PRESSURE_ALTITUDE_LIMITS
			),
			outsideAirTemperature: unitNumberFieldSchema(
				t,
				t('trueAirspeed.fields.outsideAirTemperature'),
				'temperature',
				units.temperature,
				{ min: -70, max: 60 }
			),
		})
		.superRefine((data, ctx) => {
			const speedLimits = createUnitLimits('speed', units.speed);
			const altitudeLimits = createUnitLimits('altitude', units.altitude);
			const { calibratedAirspeed, pressureAltitude } = data;

			// Zod runs this even when a field failed its own checks; avoid duplicate issues.
			if (
				!Number.isFinite(calibratedAirspeed) ||
				!Number.isFinite(pressureAltitude) ||
				!(speedLimits.toBase(calibratedAirspeed) > 0) ||
				!speedLimits.isAtMost(TAS_CALIBRATED_AIRSPEED_LIMITS.max)(calibratedAirspeed) ||
				!altitudeLimits.isAtLeast(TAS_PRESSURE_ALTITUDE_LIMITS.min)(pressureAltitude) ||
				!altitudeLimits.isAtMost(TAS_PRESSURE_ALTITUDE_LIMITS.max)(pressureAltitude)
			) {
				return;
			}

			const mach = calculateMach(
				speedLimits.toBase(calibratedAirspeed),
				altitudeLimits.toBase(pressureAltitude)
			);

			if (mach >= 1) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					path: ['calibratedAirspeed'],
					message: t('trueAirspeed.machOneOrMore'),
				});
			}
		});

const FUEL_MAX_LITRES = 10000;

// Nullish to match Prisma's optional field; empty input means none.
const optionalFuelAmountSchema = (t: ValidationTranslator, field: string) =>
	z.preprocess(
		(value) => (value === '' || value === null ? undefined : value),
		positiveNumberFieldSchema(t, field).nullish()
	);

const fuelMaxFields = [
	{ field: 'fuelBurnRate', symbolSuffix: '/h' },
	{ field: 'taxiFuel', symbolSuffix: '' },
	{ field: 'extraFuel', symbolSuffix: '' },
] as const;

export const createFuelPlanningFormDataSchema = (
	units: UnitPreferences,
	t: ValidationTranslator
) => {
	const names = {
		fuelBurnRate: t('fuelPlanning.fields.fuelBurnRate'),
		flightTime: t('fuelPlanning.fields.flightTime'),
		reserveTime: t('fuelPlanning.fields.reserveTime'),
		taxiFuel: t('fuelPlanning.fields.taxiFuel'),
		extraFuel: t('fuelPlanning.fields.extraFuel'),
	};

	return (
		z
			.object({
				fuelBurnRate: greaterThanZeroNumberFieldSchema(t, names.fuelBurnRate),
				flightTime: positiveNumberFieldSchema(t, names.flightTime).max(1440, {
					message: t('generic.max', { field: names.flightTime, limit: '24 h' }),
				}),
				reserveTime: positiveNumberFieldSchema(t, names.reserveTime).max(180, {
					message: t('generic.max', { field: names.reserveTime, limit: '180 min' }),
				}),
				taxiFuel: optionalFuelAmountSchema(t, names.taxiFuel),
				extraFuel: optionalFuelAmountSchema(t, names.extraFuel),
				fuelType: z.enum(fuelTypes.map((type) => type.value) as [FuelType, ...FuelType[]], {
					errorMap: () => ({ message: t('fuelPlanning.invalidFuelType') }),
				}),
			})
			// Mass units convert through the fuel type's density, so the maxima are checked here.
			.superRefine((data, ctx) => {
				const density = getFuelDensity(data.fuelType);

				if (density === undefined) return;

				for (const { field, symbolSuffix } of fuelMaxFields) {
					const value = data[field];

					// Zod runs this even when a field failed its own checks; avoid duplicate issues.
					if (value == null || !Number.isFinite(value)) continue;

					const { isAtMost, formatShownMax } = createUnitLimits('fuel', units.fuel, {
						context: { fuelDensityKgPerL: density },
						symbolSuffix,
					});

					if (!isAtMost(FUEL_MAX_LITRES)(value)) {
						ctx.addIssue({
							code: z.ZodIssueCode.custom,
							path: [field],
							message: t('generic.max', {
								field: names[field],
								limit: formatShownMax(FUEL_MAX_LITRES),
							}),
						});
					}
				}
			})
	);
};

type TimeSpeedDistanceSolveFor = (typeof timeSpeedDistanceSolveForOptions)[number]['value'];

// Base units: NM, kt and minutes.
const TSD_LIMITS = { distance: 10000, groundspeed: 1000, time: 1440 } as const;

const isEmptyValue = (value: unknown) => value === '' || value === null || value === undefined;

export const createTimeSpeedDistanceFormDataSchema = (
	units: UnitPreferences,
	t: ValidationTranslator
) => {
	const distanceLimits = createUnitLimits('distance', units.distance);
	const speedLimits = createUnitLimits('speed', units.speed);
	const names = {
		distance: t('timeSpeedDistance.fields.distance'),
		groundspeed: t('timeSpeedDistance.fields.groundspeed'),
		time: t('timeSpeedDistance.fields.time'),
	};

	const fields = {
		distance: {
			schema: unitNumberFieldSchema(t, names.distance, 'distance', units.distance, {
				min: 0,
				minExclusive: true,
				max: TSD_LIMITS.distance,
			}),
			toBase: distanceLimits.toBase,
			exceededMessage: t('timeSpeedDistance.resultingDistance', {
				limit: distanceLimits.formatShownMax(TSD_LIMITS.distance),
			}),
		},
		groundspeed: {
			schema: unitNumberFieldSchema(t, names.groundspeed, 'speed', units.speed, {
				min: 0,
				minExclusive: true,
				max: TSD_LIMITS.groundspeed,
			}),
			toBase: speedLimits.toBase,
			exceededMessage: t('timeSpeedDistance.resultingGroundspeed', {
				limit: speedLimits.formatShownMax(TSD_LIMITS.groundspeed),
			}),
		},
		time: {
			schema: numberFieldSchema(t, names.time)
				.gt(0, { message: t('generic.greaterThan', { field: names.time, limit: '0' }) })
				.max(TSD_LIMITS.time, {
					message: t('generic.max', { field: names.time, limit: '24 h' }),
				}),
			toBase: (value: number) => value,
			exceededMessage: t('timeSpeedDistance.resultingTime', { limit: '24 h' }),
		},
	} as const;

	const solveForValues = timeSpeedDistanceSolveForOptions.map((o) => o.value) as [
		TimeSpeedDistanceSolveFor,
		...TimeSpeedDistanceSolveFor[],
	];

	return (
		z
			.object({
				solveFor: z.enum(solveForValues, {
					errorMap: () => ({ message: t('timeSpeedDistance.invalidSolveFor') }),
				}),
				// Checked below, only when given: the solved field may hold any hidden form value.
				distance: z.unknown(),
				groundspeed: z.unknown(),
				time: z.unknown(),
			})
			.superRefine((data, ctx) => {
				const { solveFor } = data;

				// Zod runs this even when solveFor failed its own check.
				if (!solveForValues.includes(solveFor)) return;

				const baseValues = { distance: null, groundspeed: null, time: null } as Record<
					TimeSpeedDistanceSolveFor,
					number | null
				>;
				let isValid = true;

				for (const field of solveForValues) {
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

				const solved = calculateTimeSpeedDistance({ solveFor, ...baseValues })[solveFor];
				const limit = TSD_LIMITS[solveFor];

				if (solved > limit + UNIT_LIMIT_TOLERANCE * limit) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						path: ['solveFor'],
						message: fields[solveFor].exceededMessage,
					});
				}
			})
			// Saved calculations store the solved field as null.
			.transform(({ solveFor, ...values }) => {
				const toNumber = (field: TimeSpeedDistanceSolveFor) =>
					field === solveFor ? null : Number(values[field]);

				return {
					solveFor,
					distance: toNumber('distance'),
					groundspeed: toNumber('groundspeed'),
					time: toNumber('time'),
				};
			})
	);
};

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

type VariationDirection = (typeof variationDirections)[number]['value'];

export const createHeadingFormDataSchema = (t: ValidationTranslator) => {
	const variation = t('heading.fields.variation');
	const deviationCorrection = t('heading.fields.deviationCorrection');
	const deviationMessage = t('generic.between', {
		field: deviationCorrection,
		min: '-20°',
		max: '+20°',
	});

	return z.object({
		trueHeading: headingFieldSchema(t, t('heading.fields.trueHeading')),
		variation: numberFieldSchema(t, variation)
			.min(0, { message: t('generic.negative', { field: variation }) })
			.max(180, { message: t('generic.max', { field: variation, limit: '180°' }) }),
		variationDirection: z.enum(
			variationDirections.map((d) => d.value) as [
				VariationDirection,
				...VariationDirection[],
			],
			{ errorMap: () => ({ message: t('heading.invalidVariationDirection') }) }
		),
		// Nullish to match Prisma's optional field; empty input means no compass heading.
		deviationCorrection: z.preprocess(
			(value) => (value === '' || value === null ? undefined : value),
			numberFieldSchema(t, deviationCorrection)
				.min(-20, { message: deviationMessage })
				.max(20, { message: deviationMessage })
				.nullish()
		),
	});
};

const CLOUD_BASE_TEMPERATURE_LIMITS = { min: -60, max: 60 };
const CLOUD_BASE_ELEVATION_LIMITS = { min: -1500, max: 30000 };
const CLOUD_BASE_MAX_MSL = 60000;

export const createCloudBaseFormDataSchema = (units: UnitPreferences, t: ValidationTranslator) =>
	z
		.object({
			temperature: unitNumberFieldSchema(
				t,
				t('cloudBase.fields.temperature'),
				'temperature',
				units.temperature,
				CLOUD_BASE_TEMPERATURE_LIMITS
			),
			dewPoint: unitNumberFieldSchema(
				t,
				t('cloudBase.fields.dewPoint'),
				'temperature',
				units.temperature,
				CLOUD_BASE_TEMPERATURE_LIMITS
			),
			// Nullish to match Prisma's optional field; empty input means no elevation.
			elevation: z.preprocess(
				(value) => (value === '' || value === null ? undefined : value),
				unitNumberFieldSchema(
					t,
					t('cloudBase.fields.elevation'),
					'altitude',
					units.altitude,
					CLOUD_BASE_ELEVATION_LIMITS
				).nullish()
			),
		})
		.superRefine((data, ctx) => {
			const temperatureLimits = createUnitLimits('temperature', units.temperature);
			const altitudeLimits = createUnitLimits('altitude', units.altitude);
			const { temperature, dewPoint, elevation } = data;
			const isValidTemperature = (value: number) =>
				Number.isFinite(value) &&
				temperatureLimits.isAtLeast(CLOUD_BASE_TEMPERATURE_LIMITS.min)(value) &&
				temperatureLimits.isAtMost(CLOUD_BASE_TEMPERATURE_LIMITS.max)(value);

			// Zod runs this even when a field failed its own checks; avoid duplicate issues.
			if (!isValidTemperature(temperature) || !isValidTemperature(dewPoint)) return;

			const baseTemperature = temperatureLimits.toBase(temperature);

			if (!temperatureLimits.isAtMost(baseTemperature)(dewPoint)) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					path: ['dewPoint'],
					message: t('cloudBase.dewPointAboveTemperature'),
				});

				return;
			}

			if (
				typeof elevation !== 'number' ||
				!Number.isFinite(elevation) ||
				!altitudeLimits.isAtLeast(CLOUD_BASE_ELEVATION_LIMITS.min)(elevation) ||
				!altitudeLimits.isAtMost(CLOUD_BASE_ELEVATION_LIMITS.max)(elevation)
			) {
				return;
			}

			const { cloudBaseMsl } = calculateCloudBase({
				temperature: baseTemperature,
				dewPoint: temperatureLimits.toBase(dewPoint),
				elevation: altitudeLimits.toBase(elevation),
			});

			if (
				cloudBaseMsl !== null &&
				cloudBaseMsl > CLOUD_BASE_MAX_MSL + altitudeLimits.tolerance(CLOUD_BASE_MAX_MSL)
			) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					path: ['elevation'],
					message: t('cloudBase.resultingCloudBase', {
						limit: altitudeLimits.formatShownMax(CLOUD_BASE_MAX_MSL),
					}),
				});
			}
		});

type WindType = (typeof windTypes)[number]['value'];

const GLIDE_ALTITUDE_LIMITS = { min: -1500, max: 60000 };
const GLIDE_TERRAIN_ELEVATION_LIMITS = { min: -1500, max: 30000 };
const GLIDE_TRUE_AIRSPEED_LIMITS = { min: 20, max: 400 };
const GLIDE_WIND_SPEED_LIMITS = { min: 0, max: 200 };

const emptyToUndefined = (value: unknown) => (value === '' || value === null ? undefined : value);

export const createGlideDistanceFormDataSchema = (
	units: UnitPreferences,
	t: ValidationTranslator
) => {
	const glideRatio = t('glideDistance.fields.glideRatio');

	return (
		z
			.object({
				altitude: unitNumberFieldSchema(
					t,
					t('glideDistance.fields.altitude'),
					'altitude',
					units.altitude,
					GLIDE_ALTITUDE_LIMITS
				),
				terrainElevation: unitNumberFieldSchema(
					t,
					t('glideDistance.fields.terrainElevation'),
					'altitude',
					units.altitude,
					GLIDE_TERRAIN_ELEVATION_LIMITS
				),
				glideRatio: greaterThanZeroNumberFieldSchema(t, glideRatio).max(70, {
					message: t('generic.max', { field: glideRatio, limit: '70' }),
				}),
				// Nullish to match Prisma's optional fields; empty input means none.
				glideTrueAirspeed: z.preprocess(
					emptyToUndefined,
					unitNumberFieldSchema(
						t,
						t('glideDistance.fields.glideTrueAirspeed'),
						'speed',
						units.speed,
						GLIDE_TRUE_AIRSPEED_LIMITS
					).nullish()
				),
				windSpeed: z.preprocess(
					emptyToUndefined,
					unitNumberFieldSchema(
						t,
						t('glideDistance.fields.windSpeed'),
						'speed',
						units.speed,
						GLIDE_WIND_SPEED_LIMITS
					).nullish()
				),
				windType: z
					.enum(windTypes.map((type) => type.value) as [WindType, ...WindType[]], {
						errorMap: () => ({ message: t('glideDistance.invalidWindType') }),
					})
					.nullish(),
			})
			.superRefine((data, ctx) => {
				const altitudeLimits = createUnitLimits('altitude', units.altitude);
				const speedLimits = createUnitLimits('speed', units.speed);
				const isWithin =
					(
						limits: ReturnType<typeof createUnitLimits>,
						{ min, max }: { min: number; max: number }
					) =>
					(value: unknown): value is number =>
						typeof value === 'number' &&
						Number.isFinite(value) &&
						limits.isAtLeast(min)(value) &&
						limits.isAtMost(max)(value);
				const { altitude, terrainElevation, glideTrueAirspeed, windSpeed, windType } = data;

				// Zod runs this even when a field failed its own checks; avoid duplicate issues.
				if (
					isWithin(altitudeLimits, GLIDE_ALTITUDE_LIMITS)(altitude) &&
					isWithin(altitudeLimits, GLIDE_TERRAIN_ELEVATION_LIMITS)(terrainElevation) &&
					altitude <= terrainElevation
				) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						path: ['altitude'],
						message: t('glideDistance.altitudeNotAboveTerrain'),
					});
				}

				// A wind speed of 0 is no wind.
				if (
					!isWithin(speedLimits, GLIDE_WIND_SPEED_LIMITS)(windSpeed) ||
					!(windSpeed > 0)
				) {
					return;
				}

				if (windType == null) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						path: ['windType'],
						message: t('glideDistance.invalidWindType'),
					});
				}

				if (glideTrueAirspeed == null) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						path: ['glideTrueAirspeed'],
						message: t('glideDistance.trueAirspeedRequiredWithWind'),
					});

					return;
				}

				if (!isWithin(speedLimits, GLIDE_TRUE_AIRSPEED_LIMITS)(glideTrueAirspeed)) return;

				// Both speeds are in the same unit, so this check holds in any unit.
				if (
					windType === 'headwind' &&
					glideTrueAirspeed - windSpeed <= glideTrueAirspeed * GROUNDSPEED_TOLERANCE
				) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						path: ['windSpeed'],
						message: t('glideDistance.headwindNotBelowTrueAirspeed'),
					});
				}
			})
			// Saved calculations store no wind type without a wind.
			.transform((data) => ({
				...data,
				windType: data.windSpeed != null && data.windSpeed > 0 ? data.windType : null,
			}))
	);
};

export const createTurnPerformanceFormDataSchema = (
	units: UnitPreferences,
	t: ValidationTranslator
) => {
	const bankAngle = t('turnPerformance.fields.bankAngle');

	return z.object({
		trueAirspeed: unitNumberFieldSchema(
			t,
			t('turnPerformance.fields.trueAirspeed'),
			'speed',
			units.speed,
			{ min: 20, max: 400 }
		),
		bankAngle: numberFieldSchema(t, bankAngle)
			.gt(0, { message: t('generic.greaterThan', { field: bankAngle, limit: '0°' }) })
			.max(75, { message: t('generic.max', { field: bankAngle, limit: '75°' }) }),
		// Nullish to match Prisma's optional field; empty input means no stall speed.
		stallSpeed: z.preprocess(
			emptyToUndefined,
			unitNumberFieldSchema(t, t('turnPerformance.fields.stallSpeed'), 'speed', units.speed, {
				min: 0,
				minExclusive: true,
				max: 200,
			}).nullish()
		),
	});
};

type DescentSolveFor = (typeof descentSolveForOptions)[number]['value'];
type DescentInput = (typeof descentInputOptions)[number]['value'];
type DescentGivenField = 'verticalSpeed' | 'descentAngle' | 'distance';

const DESCENT_ALTITUDE_LIMITS = { min: -1500, max: 60000 };
const DESCENT_GROUNDSPEED_LIMITS = { min: 20, max: 1000 };
const DESCENT_LIMITS = { verticalSpeed: 6000, descentAngle: 10, distance: 500 } as const;

const getDescentGivenField = (
	solveFor: DescentSolveFor,
	descentInput: DescentInput
): DescentGivenField => {
	if (solveFor === 'verticalSpeed') return 'distance';

	return descentInput === 'angle' ? 'descentAngle' : 'verticalSpeed';
};

export const createDescentPlanningFormDataSchema = (
	units: UnitPreferences,
	t: ValidationTranslator
) => {
	const altitudeLimits = createUnitLimits('altitude', units.altitude);
	const speedLimits = createUnitLimits('speed', units.speed);
	const verticalSpeedLimits = createUnitLimits('verticalSpeed', units.verticalSpeed);
	const distanceLimits = createUnitLimits('distance', units.distance);
	const names = {
		verticalSpeed: t('descentPlanning.fields.verticalSpeed'),
		descentAngle: t('descentPlanning.fields.descentAngle'),
		distance: t('descentPlanning.fields.distance'),
	};

	const givenFields = {
		verticalSpeed: {
			schema: unitNumberFieldSchema(
				t,
				names.verticalSpeed,
				'verticalSpeed',
				units.verticalSpeed,
				{ min: 0, minExclusive: true, max: DESCENT_LIMITS.verticalSpeed }
			),
			toBase: verticalSpeedLimits.toBase,
		},
		descentAngle: {
			schema: numberFieldSchema(t, names.descentAngle)
				.gt(0, {
					message: t('generic.greaterThan', { field: names.descentAngle, limit: '0°' }),
				})
				.max(DESCENT_LIMITS.descentAngle, {
					message: t('generic.max', { field: names.descentAngle, limit: '10°' }),
				}),
			toBase: (value: number) => value,
		},
		distance: {
			schema: unitNumberFieldSchema(t, names.distance, 'distance', units.distance, {
				min: 0,
				minExclusive: true,
				max: DESCENT_LIMITS.distance,
			}),
			toBase: distanceLimits.toBase,
		},
	} as const;

	const solveForValues = descentSolveForOptions.map((o) => o.value) as [
		DescentSolveFor,
		...DescentSolveFor[],
	];
	const descentInputValues = descentInputOptions.map((o) => o.value) as [
		DescentInput,
		...DescentInput[],
	];

	const isAltitude = (value: unknown): value is number =>
		typeof value === 'number' &&
		Number.isFinite(value) &&
		altitudeLimits.isAtLeast(DESCENT_ALTITUDE_LIMITS.min)(value) &&
		altitudeLimits.isAtMost(DESCENT_ALTITUDE_LIMITS.max)(value);
	const isGroundspeed = (value: unknown): value is number =>
		typeof value === 'number' &&
		Number.isFinite(value) &&
		speedLimits.isAtLeast(DESCENT_GROUNDSPEED_LIMITS.min)(value) &&
		speedLimits.isAtMost(DESCENT_GROUNDSPEED_LIMITS.max)(value);

	return (
		z
			.object({
				solveFor: z.enum(solveForValues, {
					errorMap: () => ({ message: t('descentPlanning.invalidSolveFor') }),
				}),
				descentInput: z.enum(descentInputValues, {
					errorMap: () => ({ message: t('descentPlanning.invalidDescentInput') }),
				}),
				currentAltitude: unitNumberFieldSchema(
					t,
					t('descentPlanning.fields.currentAltitude'),
					'altitude',
					units.altitude,
					DESCENT_ALTITUDE_LIMITS
				),
				targetAltitude: unitNumberFieldSchema(
					t,
					t('descentPlanning.fields.targetAltitude'),
					'altitude',
					units.altitude,
					DESCENT_ALTITUDE_LIMITS
				),
				groundspeed: unitNumberFieldSchema(
					t,
					t('descentPlanning.fields.groundspeed'),
					'speed',
					units.speed,
					DESCENT_GROUNDSPEED_LIMITS
				),
				// Checked below, only when given: hidden fields may hold any form value.
				verticalSpeed: z.unknown(),
				descentAngle: z.unknown(),
				distance: z.unknown(),
			})
			.superRefine((data, ctx) => {
				const { solveFor, descentInput, currentAltitude, targetAltitude, groundspeed } =
					data;

				// Zod runs this even when fields failed their own checks; avoid duplicate issues.
				if (
					!solveForValues.includes(solveFor) ||
					!descentInputValues.includes(descentInput)
				) {
					return;
				}

				const altitudesValid = isAltitude(currentAltitude) && isAltitude(targetAltitude);

				// Both altitudes are in the same unit, so this check holds in any unit.
				if (altitudesValid && targetAltitude >= currentAltitude) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						path: ['targetAltitude'],
						message: t('descentPlanning.targetNotBelowCurrent'),
					});
				}

				const givenField = getDescentGivenField(solveFor, descentInput);
				const { schema, toBase } = givenFields[givenField];
				const value = data[givenField];
				const result = isEmptyValue(value) ? null : schema.safeParse(value);

				if (!result?.success) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						path: [givenField],
						message:
							result?.error.issues[0].message ??
							t('generic.required', { field: names[givenField] }),
					});

					return;
				}

				if (
					!altitudesValid ||
					targetAltitude >= currentAltitude ||
					!isGroundspeed(groundspeed)
				) {
					return;
				}

				const given = toBase(result.data);
				const report = calculateDescentPlanning({
					solveFor,
					descentInput,
					currentAltitude: altitudeLimits.toBase(currentAltitude),
					targetAltitude: altitudeLimits.toBase(targetAltitude),
					groundspeed: speedLimits.toBase(groundspeed),
					verticalSpeed: givenField === 'verticalSpeed' ? given : null,
					descentAngle: givenField === 'descentAngle' ? given : null,
					distance: givenField === 'distance' ? given : null,
				});

				const exceeded = [
					{
						value: report.distance,
						limit: DESCENT_LIMITS.distance,
						message: t('descentPlanning.resultingDistance', {
							limit: distanceLimits.formatShownMax(DESCENT_LIMITS.distance),
						}),
					},
					{
						value: report.verticalSpeed,
						limit: DESCENT_LIMITS.verticalSpeed,
						message: t('descentPlanning.resultingVerticalSpeed', {
							limit: verticalSpeedLimits.formatShownMax(DESCENT_LIMITS.verticalSpeed),
						}),
					},
					{
						value: report.descentAngle,
						limit: DESCENT_LIMITS.descentAngle,
						message: t('descentPlanning.resultingDescentAngle', { limit: '10°' }),
					},
				].find(({ value, limit }) => value > limit + UNIT_LIMIT_TOLERANCE * limit);

				if (exceeded) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						path: ['solveFor'],
						message: exceeded.message,
					});
				}
			})
			// Saved calculations store the fields not given in the chosen mode as null.
			.transform(({ verticalSpeed, descentAngle, distance, ...values }) => {
				const givenField = getDescentGivenField(values.solveFor, values.descentInput);
				const toNumber = (field: DescentGivenField, value: unknown) =>
					field === givenField ? Number(value) : null;

				return {
					...values,
					verticalSpeed: toNumber('verticalSpeed', verticalSpeed),
					descentAngle: toNumber('descentAngle', descentAngle),
					distance: toNumber('distance', distance),
				};
			})
	);
};

type StationType = (typeof stationTypes)[number]['value'];
type StationNumberField = 'weight' | 'fuel' | 'arm';

// Base units: kg and mm.
const WEIGHT_AND_BALANCE_LIMITS = { weight: 10000, arm: 20000, stations: 20 } as const;

const createStationNameSchema = (t: ValidationTranslator) => {
	const field = t('weightAndBalance.fields.stationName');
	const required = t('generic.required', { field });

	return z
		.string({
			required_error: required,
			invalid_type_error: t('generic.notString', { field }),
		})
		.trim()
		.min(1, { message: required })
		.max(30, { message: t('generic.tooLong', { field, max: '30' }) });
};

export const createWeightAndBalanceFormDataSchema = (
	units: UnitPreferences,
	t: ValidationTranslator
) => {
	const weightLimits = createUnitLimits('weight', units.weight);
	const armLimits = createUnitLimits('arm', units.arm);
	const maxWeight = WEIGHT_AND_BALANCE_LIMITS.weight;
	const stationNameSchema = createStationNameSchema(t);
	const names = {
		weight: t('weightAndBalance.fields.weight'),
		fuel: t('weightAndBalance.fields.fuel'),
		arm: t('weightAndBalance.fields.arm'),
	};

	const stationFields = {
		weight: unitNumberFieldSchema(t, names.weight, 'weight', units.weight, {
			min: 0,
			max: maxWeight,
		}),
		// Fuel masses convert with the fuel type's density, so the maximum is checked below.
		fuel: positiveNumberFieldSchema(t, names.fuel),
		arm: unitNumberFieldSchema(t, names.arm, 'arm', units.arm, {
			min: -WEIGHT_AND_BALANCE_LIMITS.arm,
			max: WEIGHT_AND_BALANCE_LIMITS.arm,
		}),
	} as const;

	return (
		z
			.object({
				stations: z
					.array(
						z.object({
							// Form-only id that matches rows through unit changes; never stored.
							rowId: z.string().optional(),
							name: stationNameSchema,
							type: z.enum(
								stationTypes.map((type) => type.value) as [
									StationType,
									...StationType[],
								],
								{
									errorMap: () => ({
										message: t('weightAndBalance.invalidStationType'),
									}),
								}
							),
							// Checked below: empty values must not count as 0, and the hidden
							// field of the row may hold any form value.
							weight: z.unknown(),
							fuel: z.unknown(),
							arm: z.unknown(),
						})
					)
					.min(1, { message: t('weightAndBalance.minStations') })
					.max(WEIGHT_AND_BALANCE_LIMITS.stations, {
						message: t('weightAndBalance.maxStations', {
							max: String(WEIGHT_AND_BALANCE_LIMITS.stations),
						}),
					}),
				fuelType: z.enum(fuelTypes.map((type) => type.value) as [FuelType, ...FuelType[]], {
					errorMap: () => ({ message: t('weightAndBalance.invalidFuelType') }),
				}),
				// Nullish to match Prisma's optional field; empty input means no maximum.
				maxTakeoffWeight: z.preprocess(
					emptyToUndefined,
					unitNumberFieldSchema(
						t,
						t('weightAndBalance.fields.maxTakeoffWeight'),
						'weight',
						units.weight,
						{ min: 0, minExclusive: true, max: maxWeight }
					).nullish()
				),
			})
			.superRefine((data, ctx) => {
				const { stations, fuelType } = data;
				const density = getFuelDensity(fuelType);
				const context = { fuelDensityKgPerL: density };

				// Zod runs this even when the station count or a name failed its own check.
				let isValid =
					stations.length >= 1 &&
					stations.length <= WEIGHT_AND_BALANCE_LIMITS.stations &&
					density !== undefined;

				const baseStations = stations.map((station, index) => {
					const parseField = (field: StationNumberField) => {
						const value = station[field];
						const result = isEmptyValue(value)
							? null
							: stationFields[field].safeParse(value);

						if (!result?.success) {
							ctx.addIssue({
								code: z.ZodIssueCode.custom,
								path: ['stations', index, field],
								message:
									result?.error.issues[0].message ??
									t('generic.required', { field: names[field] }),
							});

							return null;
						}

						return result.data;
					};

					const shownValue = parseField(station.type);
					const arm = parseField('arm');

					if (!stationNameSchema.safeParse(station.name).success) isValid = false;

					if (shownValue === null || arm === null) {
						isValid = false;

						return null;
					}

					if (station.type === 'weight') {
						return {
							...station,
							weight: weightLimits.toBase(shownValue),
							fuel: null,
							arm: armLimits.toBase(arm),
						};
					}

					if (density === undefined) return null;

					const fuel = toBaseUnit(shownValue, 'fuel', units.fuel, context);

					if (fuel * density > maxWeight + weightLimits.tolerance(maxWeight)) {
						isValid = false;
						ctx.addIssue({
							code: z.ZodIssueCode.custom,
							path: ['stations', index, 'fuel'],
							message: t('generic.max', {
								field: t('weightAndBalance.fields.fuelWeight'),
								limit: weightLimits.formatShownMax(maxWeight),
							}),
						});

						return null;
					}

					return { ...station, weight: null, fuel, arm: armLimits.toBase(arm) };
				});

				if (!isValid) return;

				const { totalWeight } = calculateWeightAndBalance({
					stations: baseStations.filter(
						(station): station is NonNullable<typeof station> => station !== null
					),
					fuelType,
					maxTakeoffWeight: null,
				});

				if (!(totalWeight > 0)) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						path: ['stations'],
						message: t('generic.greaterThan', {
							field: t('weightAndBalance.fields.totalWeight'),
							limit: '0',
						}),
					});
				}
			})
			// Saved calculations store the hidden field of each row as null.
			.transform(({ stations, ...values }) => ({
				...values,
				stations: stations.map(({ weight, fuel, arm, ...station }) => ({
					...station,
					weight: station.type === 'weight' ? Number(weight) : null,
					fuel: station.type === 'fuel' ? Number(fuel) : null,
					arm: Number(arm),
				})),
			}))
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

const unitValueSchema = <Q extends UnitQuantity>(t: ValidationTranslator, quantity: Q) => {
	const values = getUnitOptions(quantity).map((o) => o.value);
	const key: UnitQuantity = quantity;

	return z.enum(values as unknown as [UnitValue<Q>, ...UnitValue<Q>[]], {
		errorMap: () => ({ message: t(`preferences.invalidUnit.${key}`) }),
	});
};

export const createUnitPreferencesSchema = (t: ValidationTranslator) =>
	z.object(
		{
			speed: unitValueSchema(t, 'speed'),
			altitude: unitValueSchema(t, 'altitude'),
			temperature: unitValueSchema(t, 'temperature'),
			pressure: unitValueSchema(t, 'pressure'),
			fuel: unitValueSchema(t, 'fuel'),
			distance: unitValueSchema(t, 'distance'),
			verticalSpeed: unitValueSchema(t, 'verticalSpeed'),
			weight: unitValueSchema(t, 'weight'),
			arm: unitValueSchema(t, 'arm'),
			runningDistance: unitValueSchema(t, 'runningDistance'),
			pace: unitValueSchema(t, 'pace'),
		},
		{ required_error: t('preferences.unitsRequired') }
	) satisfies z.ZodType<UnitPreferences>;

type CurrencyValue = (typeof currencies)[number]['value'];

export const createUserPreferencesSchema = (t: ValidationTranslator) =>
	z.object({
		theme: z.enum(themes, { errorMap: () => ({ message: t('preferences.invalidTheme') }) }),
		currency: z.enum(currencies.map((c) => c.value) as [CurrencyValue, ...CurrencyValue[]], {
			errorMap: () => ({ message: t('preferences.invalidCurrency') }),
		}),
		locale: z.enum(locales, {
			errorMap: () => ({ message: t('preferences.invalidLanguage') }),
		}),
		units: createUnitPreferencesSchema(t),
	});

export const createPreferencesFormSchema = (t: ValidationTranslator) =>
	createUserPreferencesSchema(t).omit({ theme: true });
