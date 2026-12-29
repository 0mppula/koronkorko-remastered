import { getCalculationsQueryKey } from '@/constants/api';
import { CalculatorId, calculators } from '@/constants/calculators';
import type { ConsentKind } from '@/constants/consent';
import db from '@/lib/db';
import { BASE_UNITS, UnitPreferences } from '@/lib/units';
import {
	createAnnualizedReturnFormDataSchema,
	createBreakEvenPointFormDataSchema,
	createCaloriesBurnedFormDataSchema,
	createCloudBaseFormDataSchema,
	createCompoundInterestFormDataSchema,
	createCrosswindFormDataSchema,
	createDensityAltitudeFormDataSchema,
	createDescentPlanningFormDataSchema,
	createDividendYieldFormDataSchema,
	createDollarCostAverageFormDataSchema,
	createEnterpriseValueFormDataSchema,
	createEventProbabilityFormDataSchema,
	createFuelPlanningFormDataSchema,
	createGlideDistanceFormDataSchema,
	createHeadingFormDataSchema,
	createHeartRateZonesFormDataSchema,
	createInvestmentTimeFormDataSchema,
	createLiquidationPriceFormDataSchema,
	createMarkupFormDataSchema,
	createOneRepMaxFormDataSchema,
	createPercentageFormDataSchema,
	createPresentValueFormDataSchema,
	createPriceToEarningsRatioFormDataSchema,
	createRunningPaceFormDataSchema,
	createTimeSpeedDistanceFormDataSchema,
	createTrueAirspeedFormDataSchema,
	createTurnPerformanceFormDataSchema,
	createWeightAndBalanceFormDataSchema,
	createWindTriangleFormDataSchema,
	ValidationTranslator,
} from '@/schemas';
import type { Prisma } from '@prisma/client';
import { z } from 'zod';
import {
	CalculationDelegate,
	CalculationStore,
	createModelStore,
	createSharedStore,
} from './stores';

type ParseFormData<TFormData> = (formData: unknown, t: ValidationTranslator) => TFormData;
type FormDataSchema<TFormData> = z.ZodType<TFormData, z.ZodTypeDef, unknown>;

interface EntryOptions {
	// For health-related values: saving and changing them needs this consent, and withdrawing it
	// deletes them.
	consent?: ConsentKind;
}

export interface CalculationRegistryEntry<TFormData = unknown> extends EntryOptions {
	store: CalculationStore<TFormData>;
	// Throws a ZodError. Only what it returns is stored, never the request body.
	parseFormData: ParseFormData<TFormData>;
}

export const parseWith =
	<TFormData>(
		createSchema: (t: ValidationTranslator) => FormDataSchema<TFormData>
	): ParseFormData<TFormData> =>
	(formData, t) =>
		createSchema(t).parse(formData);

// For calculators with unit fields: saved values are in base units.
export const parseInBaseUnits =
	<TFormData>(
		createSchema: (units: UnitPreferences, t: ValidationTranslator) => FormDataSchema<TFormData>
	): ParseFormData<TFormData> =>
	(formData, t) =>
		createSchema(BASE_UNITS, t).parse(formData);

// Only for the 28 calculators with a Prisma model of their own. A schema that doesn't fit the model
// is a type error.
export const modelEntry = <TFormData>(
	delegate: CalculationDelegate<TFormData>,
	parseFormData: ParseFormData<TFormData>,
	options?: EntryOptions
): CalculationRegistryEntry => ({
	store: createModelStore(delegate),
	parseFormData,
	...options,
});

// For every new calculator: it needs no Prisma model. The schema is the only check of what is
// saved.
export const sharedEntry = <TFormData extends Prisma.InputJsonObject>(
	calculator: CalculatorId,
	parseFormData: ParseFormData<TFormData>,
	options?: EntryOptions
): CalculationRegistryEntry => ({
	store: createSharedStore<TFormData>(calculator),
	parseFormData,
	...options,
});

const calculationRegistry: Record<CalculatorId, CalculationRegistryEntry> = {
	compoundInterest: modelEntry(
		db.compoundInterestCalculation,
		parseWith(createCompoundInterestFormDataSchema)
	),
	annualizedReturn: modelEntry(
		db.annualizedReturnCalculation,
		parseWith(createAnnualizedReturnFormDataSchema)
	),
	presentValue: modelEntry(
		db.presentValueCalculation,
		parseWith(createPresentValueFormDataSchema)
	),
	investmentTime: modelEntry(
		db.investmentTimeCalculation,
		parseWith(createInvestmentTimeFormDataSchema)
	),
	breakEvenPoint: modelEntry(
		db.breakEvenPointCalculation,
		parseWith(createBreakEvenPointFormDataSchema)
	),
	markup: modelEntry(db.markupCalculation, parseWith(createMarkupFormDataSchema)),
	eventProbability: modelEntry(
		db.eventProbabilityCalculation,
		parseWith(createEventProbabilityFormDataSchema)
	),
	priceToEarningsRatio: modelEntry(
		db.priceToEarningsRatioCalculation,
		parseWith(createPriceToEarningsRatioFormDataSchema)
	),
	dollarCostAverage: modelEntry(
		db.dollarCostAverageCalculation,
		parseWith(createDollarCostAverageFormDataSchema)
	),
	enterpriseValue: modelEntry(
		db.enterpriseValueCalculation,
		parseWith(createEnterpriseValueFormDataSchema)
	),
	liquidationPrice: modelEntry(
		db.liquidationPriceCalculation,
		parseWith(createLiquidationPriceFormDataSchema)
	),
	dividendYield: modelEntry(
		db.dividendYieldCalculation,
		parseWith(createDividendYieldFormDataSchema)
	),
	crosswind: modelEntry(db.crosswindCalculation, parseInBaseUnits(createCrosswindFormDataSchema)),
	windTriangle: modelEntry(
		db.windTriangleCalculation,
		parseInBaseUnits(createWindTriangleFormDataSchema)
	),
	densityAltitude: modelEntry(
		db.densityAltitudeCalculation,
		parseInBaseUnits(createDensityAltitudeFormDataSchema)
	),
	fuelPlanning: modelEntry(
		db.fuelPlanningCalculation,
		parseInBaseUnits(createFuelPlanningFormDataSchema)
	),
	trueAirspeed: modelEntry(
		db.trueAirspeedCalculation,
		parseInBaseUnits(createTrueAirspeedFormDataSchema)
	),
	timeSpeedDistance: modelEntry(
		db.timeSpeedDistanceCalculation,
		parseInBaseUnits(createTimeSpeedDistanceFormDataSchema)
	),
	heading: modelEntry(db.headingCalculation, parseWith(createHeadingFormDataSchema)),
	cloudBase: modelEntry(db.cloudBaseCalculation, parseInBaseUnits(createCloudBaseFormDataSchema)),
	glideDistance: modelEntry(
		db.glideDistanceCalculation,
		parseInBaseUnits(createGlideDistanceFormDataSchema)
	),
	turnPerformance: modelEntry(
		db.turnPerformanceCalculation,
		parseInBaseUnits(createTurnPerformanceFormDataSchema)
	),
	descentPlanning: modelEntry(
		db.descentPlanningCalculation,
		parseInBaseUnits(createDescentPlanningFormDataSchema)
	),
	weightAndBalance: modelEntry(
		db.weightAndBalanceCalculation,
		parseInBaseUnits(createWeightAndBalanceFormDataSchema)
	),
	oneRepMax: modelEntry(db.oneRepMaxCalculation, parseInBaseUnits(createOneRepMaxFormDataSchema)),
	heartRateZones: modelEntry(
		db.heartRateZonesCalculation,
		parseWith(createHeartRateZonesFormDataSchema),
		{ consent: 'body' }
	),
	caloriesBurned: modelEntry(
		db.caloriesBurnedCalculation,
		parseInBaseUnits(createCaloriesBurnedFormDataSchema),
		{ consent: 'body' }
	),
	runningPace: modelEntry(
		db.runningPaceCalculation,
		parseInBaseUnits(createRunningPaceFormDataSchema)
	),
	percentage: sharedEntry('percentage', parseWith(createPercentageFormDataSchema)),
};

// Every calculator, for what concerns all of a user's calculations.
export const calculationEntries = calculators.map(({ id }) => ({
	id,
	...calculationRegistry[id],
}));

// The name comes from the address: it is looked up in the list and never used as an object key.
export const getCalculationEntry = (collection: string): CalculationRegistryEntry | undefined => {
	const calculator = calculators.find(({ id }) => getCalculationsQueryKey(id) === collection);

	return calculator && calculationRegistry[calculator.id];
};
