import { createTranslator } from 'next-intl';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import type { Messages } from '@/i18n/messages';
import {
	BASE_UNITS,
	formDataFromBaseUnits,
	fromBaseUnit,
	toBaseUnit,
	UnitPreferences,
	UnitQuantity,
} from '@/lib/units';
import { getFuelUnitContext } from '@/lib/utils';
import enValidation from '@/messages/en/validation.json';
import fiValidation from '@/messages/fi/validation.json';
import * as schemas from '@/schemas';

// The tests check the English messages; the schemas are built as the client and API build them.
const t = createTranslator({
	locale: 'en',
	messages: { validation: enValidation } as Messages,
	namespace: 'validation',
});

const unitNumberFieldSchema = (
	field: string,
	quantity: UnitQuantity,
	unit: string,
	limits: Parameters<typeof schemas.unitNumberFieldSchema>[4]
) => schemas.unitNumberFieldSchema(t, field, quantity, unit, limits);

const calculationNameStringSchema = schemas.createCalculationNameStringSchema(t);
const calculationNameFormDataSchema = schemas.createCalculationNameFormDataSchema(t);
const markupFormDataSchema = schemas.createMarkupFormDataSchema(t);
const breakEvenPointFormDataSchema = schemas.createBreakEvenPointFormDataSchema(t);
const investmentTimeFormDataSchema = schemas.createInvestmentTimeFormDataSchema(t);
const presentValueFormDataSchema = schemas.createPresentValueFormDataSchema(t);
const annualizedReturnFormDataSchema = schemas.createAnnualizedReturnFormDataSchema(t);
const compoundInterestFormDataSchema = schemas.createCompoundInterestFormDataSchema(t);
const eventProbabilityFormDataSchema = schemas.createEventProbabilityFormDataSchema(t);
const priceToEarningsRatioFormDataSchema = schemas.createPriceToEarningsRatioFormDataSchema(t);
const dollarCostAverageFormDataSchema = schemas.createDollarCostAverageFormDataSchema(t);
const enterpriseValueFormDataSchema = schemas.createEnterpriseValueFormDataSchema(t);
const liquidationPriceFormDataSchema = schemas.createLiquidationPriceFormDataSchema(t);
const dividendYieldFormDataSchema = schemas.createDividendYieldFormDataSchema(t);
const headingFormDataSchema = schemas.createHeadingFormDataSchema(t);
const heartRateZonesFormDataSchema = schemas.createHeartRateZonesFormDataSchema(t);
const unitPreferencesSchema = schemas.createUnitPreferencesSchema(t);
const userPreferencesSchema = schemas.createUserPreferencesSchema(t);
const preferencesFormSchema = schemas.createPreferencesFormSchema(t);

const createCrosswindFormDataSchema = (units: UnitPreferences) =>
	schemas.createCrosswindFormDataSchema(units, t);
const createWindTriangleFormDataSchema = (units: UnitPreferences) =>
	schemas.createWindTriangleFormDataSchema(units, t);
const createDensityAltitudeFormDataSchema = (units: UnitPreferences) =>
	schemas.createDensityAltitudeFormDataSchema(units, t);
const createTrueAirspeedFormDataSchema = (units: UnitPreferences) =>
	schemas.createTrueAirspeedFormDataSchema(units, t);
const createFuelPlanningFormDataSchema = (units: UnitPreferences) =>
	schemas.createFuelPlanningFormDataSchema(units, t);
const createTimeSpeedDistanceFormDataSchema = (units: UnitPreferences) =>
	schemas.createTimeSpeedDistanceFormDataSchema(units, t);
const createRunningPaceFormDataSchema = (units: UnitPreferences) =>
	schemas.createRunningPaceFormDataSchema(units, t);
const createCloudBaseFormDataSchema = (units: UnitPreferences) =>
	schemas.createCloudBaseFormDataSchema(units, t);
const createGlideDistanceFormDataSchema = (units: UnitPreferences) =>
	schemas.createGlideDistanceFormDataSchema(units, t);
const createTurnPerformanceFormDataSchema = (units: UnitPreferences) =>
	schemas.createTurnPerformanceFormDataSchema(units, t);
const createDescentPlanningFormDataSchema = (units: UnitPreferences) =>
	schemas.createDescentPlanningFormDataSchema(units, t);
const createWeightAndBalanceFormDataSchema = (units: UnitPreferences) =>
	schemas.createWeightAndBalanceFormDataSchema(units, t);
const createOneRepMaxFormDataSchema = (units: UnitPreferences) =>
	schemas.createOneRepMaxFormDataSchema(units, t);
const createCaloriesBurnedFormDataSchema = (units: UnitPreferences) =>
	schemas.createCaloriesBurnedFormDataSchema(units, t);

const crosswindFormDataSchema = createCrosswindFormDataSchema(BASE_UNITS);
const windTriangleFormDataSchema = createWindTriangleFormDataSchema(BASE_UNITS);
const densityAltitudeFormDataSchema = createDensityAltitudeFormDataSchema(BASE_UNITS);
const trueAirspeedFormDataSchema = createTrueAirspeedFormDataSchema(BASE_UNITS);
const fuelPlanningFormDataSchema = createFuelPlanningFormDataSchema(BASE_UNITS);
const timeSpeedDistanceFormDataSchema = createTimeSpeedDistanceFormDataSchema(BASE_UNITS);
const runningPaceFormDataSchema = createRunningPaceFormDataSchema(BASE_UNITS);
const cloudBaseFormDataSchema = createCloudBaseFormDataSchema(BASE_UNITS);
const glideDistanceFormDataSchema = createGlideDistanceFormDataSchema(BASE_UNITS);
const turnPerformanceFormDataSchema = createTurnPerformanceFormDataSchema(BASE_UNITS);
const descentPlanningFormDataSchema = createDescentPlanningFormDataSchema(BASE_UNITS);
const weightAndBalanceFormDataSchema = createWeightAndBalanceFormDataSchema(BASE_UNITS);
const oneRepMaxFormDataSchema = createOneRepMaxFormDataSchema(BASE_UNITS);
const caloriesBurnedFormDataSchema = createCaloriesBurnedFormDataSchema(BASE_UNITS);

// Expected behavior is based on what each calculator needs for a meaningful result.

const issueFields = (result: z.SafeParseReturnType<unknown, unknown>) =>
	result.success ? [] : result.error.issues.map((issue) => issue.path[0]);

const issueMessages = (result: z.SafeParseReturnType<unknown, unknown>) =>
	result.success ? [] : result.error.issues.map((issue) => issue.message);

const itRejectsMissingFields = (schema: z.ZodTypeAny, base: Record<string, unknown>) => {
	it.each(Object.keys(base))('rejects a missing %s', (field) => {
		const input = { ...base };
		delete input[field];

		const result = schema.safeParse(input);

		expect(result.success).toBe(false);
		expect(issueFields(result)).toContain(field);
	});
};

const itRejectsNegativeFields = (
	schema: z.ZodTypeAny,
	base: Record<string, unknown>,
	fields: string[]
) => {
	it.each(fields)('rejects a negative %s', (field) => {
		const result = schema.safeParse({ ...base, [field]: -1 });

		expect(result.success).toBe(false);
		expect(issueFields(result)).toContain(field);
	});
};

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

describe('positiveNumberFieldSchema (markup cost)', () => {
	const cost = markupFormDataSchema.shape.cost;

	it.each([
		[0, 0],
		[1.5, 1.5],
		['12.5', 12.5],
		[' 7 ', 7],
		['1e3', 1000],
		['30.416666666666666666666666666667', 30.416666666666668],
	])('accepts %j as %d', (input, expected) => {
		expect(cost.parse(input)).toBe(expected);
	});

	it.each(['', '   ', null])('coerces %j to 0', (input) => {
		expect(cost.parse(input)).toBe(0);
	});

	it.each([-0.01, '-5'])('rejects the negative value %j', (input) => {
		expect(issueMessages(cost.safeParse(input))).toEqual(['Cost cannot be negative']);
	});

	it.each(['abc', undefined])('rejects the non-number %j', (input) => {
		expect(issueMessages(cost.safeParse(input))).toEqual(['Cost has to be a number']);
	});

	// FINDING: there is no .finite(), so 'Infinity' coerces to Infinity and passes min(0)
	it('rejects Infinity', () => {
		expect(cost.safeParse('Infinity').success).toBe(false);
	});
});

describe('positiveIntegerFieldSchema (event tries)', () => {
	const eventTries = eventProbabilityFormDataSchema.shape.eventTries;

	it.each([
		[0, 0],
		[10, 10],
		['3', 3],
	])('accepts %j', (input, expected) => {
		expect(eventTries.parse(input)).toBe(expected);
	});

	it.each([1.5, '2.5', -1])('rejects %j', (input) => {
		expect(eventTries.safeParse(input).success).toBe(false);
	});
});

describe('positiveNumberFieldSchemaWithMax (present value duration)', () => {
	const duration = presentValueFormDataSchema.shape.duration;

	it.each([
		[0, 0],
		[200, 200],
		['200', 200],
	])('accepts %j', (input, expected) => {
		expect(duration.parse(input)).toBe(expected);
	});

	it('rejects values above the max', () => {
		expect(issueMessages(duration.safeParse(200.01))).toEqual([
			'Duration cannot be greater than 200',
		]);
	});

	it('rejects negative values', () => {
		expect(duration.safeParse(-1).success).toBe(false);
	});
});

describe('numberFieldSchema (earnings per share)', () => {
	const earningsPerShare = priceToEarningsRatioFormDataSchema.shape.earningsPerShare;

	it.each([
		[-5, -5],
		[0, 0],
		['-2.5', -2.5],
	])('accepts %j', (input, expected) => {
		expect(earningsPerShare.parse(input)).toBe(expected);
	});

	it.each(['abc', undefined])('rejects %j', (input) => {
		expect(issueMessages(earningsPerShare.safeParse(input))).toEqual([
			'Earnings per share has to be a number',
		]);
	});
});

describe('markupFormDataSchema', () => {
	const base = { cost: 100, salesPrice: 150 };

	it('accepts valid input', () => {
		expect(markupFormDataSchema.parse(base)).toEqual(base);
	});

	it('accepts a sales price below cost', () => {
		expect(markupFormDataSchema.safeParse({ cost: 100, salesPrice: 80 }).success).toBe(true);
	});

	it('accepts a zero cost', () => {
		expect(markupFormDataSchema.safeParse({ ...base, cost: 0 }).success).toBe(true);
	});

	it('rejects a non-numeric string', () => {
		expect(markupFormDataSchema.safeParse({ ...base, cost: 'abc' }).success).toBe(false);
	});

	itRejectsMissingFields(markupFormDataSchema, base);
	itRejectsNegativeFields(markupFormDataSchema, base, ['cost', 'salesPrice']);
});

describe('breakEvenPointFormDataSchema', () => {
	const base = { fixedCosts: 10000, variableCostPerUnit: 30, pricePerUnit: 50 };

	it('accepts valid input', () => {
		expect(breakEvenPointFormDataSchema.parse(base)).toEqual(base);
	});

	it('accepts zero fixed costs', () => {
		expect(breakEvenPointFormDataSchema.safeParse({ ...base, fixedCosts: 0 }).success).toBe(
			true
		);
	});

	itRejectsMissingFields(breakEvenPointFormDataSchema, base);
	itRejectsNegativeFields(breakEvenPointFormDataSchema, base, Object.keys(base));

	// FINDING: a price below variable cost gives a negative break-even point
	it('rejects a price below variable cost', () => {
		const result = breakEvenPointFormDataSchema.safeParse({
			...base,
			variableCostPerUnit: 60,
			pricePerUnit: 50,
		});

		expect(result.success).toBe(false);
	});

	// FINDING: a price equal to variable cost divides by zero (Infinity units)
	it('rejects a price equal to variable cost', () => {
		const result = breakEvenPointFormDataSchema.safeParse({
			...base,
			variableCostPerUnit: 50,
			pricePerUnit: 50,
		});

		expect(result.success).toBe(false);
	});

	// FINDING: a zero price and zero variable cost give NaN
	it('rejects a zero price', () => {
		const result = breakEvenPointFormDataSchema.safeParse({
			...base,
			variableCostPerUnit: 0,
			pricePerUnit: 0,
		});

		expect(result.success).toBe(false);
	});
});

describe('investmentTimeFormDataSchema', () => {
	const base = { startingBalance: 1000, endingBalance: 2000, annualInterestRate: 7 };

	it('accepts valid input', () => {
		expect(investmentTimeFormDataSchema.parse(base)).toEqual(base);
	});

	it('rejects equal starting and ending values on both fields', () => {
		const result = investmentTimeFormDataSchema.safeParse({
			...base,
			startingBalance: 2000,
		});

		expect(issueFields(result)).toEqual(['endingBalance', 'startingBalance']);
	});

	it('rejects a starting value above the ending value', () => {
		const result = investmentTimeFormDataSchema.safeParse({
			...base,
			startingBalance: 3000,
		});

		expect(result.success).toBe(false);
	});

	it.each([
		['startingBalance', 0],
		['endingBalance', 0],
		['annualInterestRate', 0],
	])('accepts a zero %s', (field, value) => {
		expect(investmentTimeFormDataSchema.safeParse({ ...base, [field]: value }).success).toBe(
			true
		);
	});

	itRejectsMissingFields(investmentTimeFormDataSchema, base);
	itRejectsNegativeFields(investmentTimeFormDataSchema, base, Object.keys(base));
});

describe('presentValueFormDataSchema', () => {
	const base = { startingBalance: 10000, duration: 10, durationMultiplier: 12, discountRate: 5 };

	it('accepts valid input', () => {
		expect(presentValueFormDataSchema.parse(base)).toEqual(base);
	});

	it.each([
		['duration', 0],
		['discountRate', 0],
	])('accepts a zero %s', (field, value) => {
		expect(presentValueFormDataSchema.safeParse({ ...base, [field]: value }).success).toBe(
			true
		);
	});

	it('coerces the duration multiplier from a select value', () => {
		expect(presentValueFormDataSchema.parse({ ...base, durationMultiplier: '3' })).toEqual({
			...base,
			durationMultiplier: 3,
		});
	});

	it('rejects a duration above 200', () => {
		expect(presentValueFormDataSchema.safeParse({ ...base, duration: 201 }).success).toBe(
			false
		);
	});

	itRejectsMissingFields(presentValueFormDataSchema, base);
	itRejectsNegativeFields(presentValueFormDataSchema, base, Object.keys(base));
});

describe('annualizedReturnFormDataSchema', () => {
	const base = {
		startingBalance: 1000,
		endingBalance: 2000,
		duration: 5,
		durationMultiplier: 12,
	};

	it('accepts valid input', () => {
		expect(annualizedReturnFormDataSchema.parse(base)).toEqual(base);
	});

	it('accepts a zero ending value', () => {
		expect(
			annualizedReturnFormDataSchema.safeParse({ ...base, endingBalance: 0 }).success
		).toBe(true);
	});

	it('rejects a duration above 200', () => {
		expect(annualizedReturnFormDataSchema.safeParse({ ...base, duration: 201 }).success).toBe(
			false
		);
	});

	itRejectsMissingFields(annualizedReturnFormDataSchema, base);
	itRejectsNegativeFields(annualizedReturnFormDataSchema, base, Object.keys(base));

	// FINDING: a zero starting value divides by zero (Infinity return)
	it('rejects a zero starting value', () => {
		expect(
			annualizedReturnFormDataSchema.safeParse({ ...base, startingBalance: 0 }).success
		).toBe(false);
	});

	// FINDING: a zero duration makes the exponent 1/0
	it('rejects a zero duration', () => {
		expect(annualizedReturnFormDataSchema.safeParse({ ...base, duration: 0 }).success).toBe(
			false
		);
	});

	// FINDING: a zero duration multiplier makes the exponent 1/0
	it('rejects a zero duration multiplier', () => {
		expect(
			annualizedReturnFormDataSchema.safeParse({ ...base, durationMultiplier: 0 }).success
		).toBe(false);
	});
});

describe('compoundInterestFormDataSchema', () => {
	const base = {
		startingBalance: 1000,
		contribution: 100,
		contributionMultiplier: 1,
		contributionFrequency: 12,
		interestRate: 7,
		compoundFrequency: 12,
		duration: 10,
		durationMultiplier: 12,
	};

	it('accepts valid input', () => {
		expect(compoundInterestFormDataSchema.parse(base)).toEqual(base);
	});

	it.each([-1, '-1'])('accepts the withdraw multiplier %j', (contributionMultiplier) => {
		expect(
			compoundInterestFormDataSchema.parse({ ...base, contributionMultiplier })
				.contributionMultiplier
		).toBe(-1);
	});

	it.each([0, 2, -2])('rejects the contribution multiplier %j', (contributionMultiplier) => {
		const result = compoundInterestFormDataSchema.safeParse({
			...base,
			contributionMultiplier,
		});

		expect(issueMessages(result)).toEqual(['Contribution multiplier must be either -1 or 1']);
	});

	// FINDING: only 0 is excluded inside [-1, 1], so fractions pass despite the error message
	it.each([0.5, -0.5])('rejects the contribution multiplier %j', (contributionMultiplier) => {
		const result = compoundInterestFormDataSchema.safeParse({
			...base,
			contributionMultiplier,
		});

		expect(result.success).toBe(false);
	});

	it.each([
		['contributionFrequency', 0],
		['interestRate', 0],
		['duration', 0],
	])('accepts a zero %s', (field, value) => {
		expect(compoundInterestFormDataSchema.safeParse({ ...base, [field]: value }).success).toBe(
			true
		);
	});

	it('rejects a duration above 200', () => {
		expect(compoundInterestFormDataSchema.safeParse({ ...base, duration: 201 }).success).toBe(
			false
		);
	});

	itRejectsMissingFields(compoundInterestFormDataSchema, base);
	itRejectsNegativeFields(
		compoundInterestFormDataSchema,
		base,
		Object.keys(base).filter((field) => field !== 'contributionMultiplier')
	);

	// FINDING: a zero compound frequency divides the rate by zero
	it('rejects a zero compound frequency', () => {
		expect(
			compoundInterestFormDataSchema.safeParse({ ...base, compoundFrequency: 0 }).success
		).toBe(false);
	});
});

describe('eventProbabilityFormDataSchema', () => {
	const base = { eventProbabilityPercent: 50, eventTries: 10 };

	it('accepts valid input', () => {
		expect(eventProbabilityFormDataSchema.parse(base)).toEqual(base);
	});

	it.each([0, 100])('accepts a %d% probability', (eventProbabilityPercent) => {
		expect(
			eventProbabilityFormDataSchema.safeParse({ ...base, eventProbabilityPercent }).success
		).toBe(true);
	});

	it('rejects a probability above 100%', () => {
		const result = eventProbabilityFormDataSchema.safeParse({
			...base,
			eventProbabilityPercent: 100.01,
		});

		expect(issueMessages(result)).toEqual(['Event probability cannot be greater than 100']);
	});

	it('accepts zero tries', () => {
		expect(eventProbabilityFormDataSchema.safeParse({ ...base, eventTries: 0 }).success).toBe(
			true
		);
	});

	it('rejects fractional tries', () => {
		expect(eventProbabilityFormDataSchema.safeParse({ ...base, eventTries: 1.5 }).success).toBe(
			false
		);
	});

	it('rejects fractional tries with the whole number message', () => {
		const result = eventProbabilityFormDataSchema.safeParse({ ...base, eventTries: 1.5 });

		expect(issueMessages(result)).toEqual(['Event tries must be a whole number']);
	});

	itRejectsMissingFields(eventProbabilityFormDataSchema, base);
	itRejectsNegativeFields(eventProbabilityFormDataSchema, base, Object.keys(base));
});

describe('priceToEarningsRatioFormDataSchema', () => {
	const base = { sharePrice: 100, earningsPerShare: 5 };

	it('accepts valid input', () => {
		expect(priceToEarningsRatioFormDataSchema.parse(base)).toEqual(base);
	});

	it.each([-5, 0])('accepts earnings per share of %d', (earningsPerShare) => {
		expect(
			priceToEarningsRatioFormDataSchema.safeParse({ ...base, earningsPerShare }).success
		).toBe(true);
	});

	it('rejects a non-numeric share price', () => {
		expect(
			priceToEarningsRatioFormDataSchema.safeParse({ ...base, sharePrice: 'abc' }).success
		).toBe(false);
	});

	itRejectsMissingFields(priceToEarningsRatioFormDataSchema, base);
	itRejectsNegativeFields(priceToEarningsRatioFormDataSchema, base, ['sharePrice']);
});

describe('dollarCostAverageFormDataSchema', () => {
	const base = {
		initialInvestment: 1000,
		sharePrice: 100,
		deposit: 100,
		depositFrequency: 30.416666666666668,
		interestRate: 10,
		compoundFrequency: 12,
		duration: 1,
		durationMultiplier: 12,
	};

	it('accepts valid input', () => {
		expect(dollarCostAverageFormDataSchema.parse(base)).toEqual(base);
	});

	it('coerces the monthly deposit frequency from a select value', () => {
		const result = dollarCostAverageFormDataSchema.parse({
			...base,
			depositFrequency: '30.416666666666666666666666666667',
		});

		expect(result.depositFrequency).toBe(30.416666666666668);
	});

	it.each([
		['deposit', 0],
		['interestRate', 0],
		['duration', 0],
	])('accepts a zero %s', (field, value) => {
		expect(dollarCostAverageFormDataSchema.safeParse({ ...base, [field]: value }).success).toBe(
			true
		);
	});

	itRejectsMissingFields(dollarCostAverageFormDataSchema, base);
	itRejectsNegativeFields(dollarCostAverageFormDataSchema, base, Object.keys(base));

	// FINDING: a zero deposit frequency makes the deposit count Infinity and hangs the browser
	it('rejects a zero deposit frequency', () => {
		expect(
			dollarCostAverageFormDataSchema.safeParse({ ...base, depositFrequency: 0 }).success
		).toBe(false);
	});

	// FINDING: a zero share price divides by zero (Infinity shares, NaN results)
	it('rejects a zero share price', () => {
		expect(dollarCostAverageFormDataSchema.safeParse({ ...base, sharePrice: 0 }).success).toBe(
			false
		);
	});

	// FINDING: a zero compound frequency silently ignores the price growth
	it('rejects a zero compound frequency', () => {
		expect(
			dollarCostAverageFormDataSchema.safeParse({ ...base, compoundFrequency: 0 }).success
		).toBe(false);
	});

	// FINDING: unlike the other calculators, the duration has no max of 200
	it('rejects a duration above 200', () => {
		expect(dollarCostAverageFormDataSchema.safeParse({ ...base, duration: 201 }).success).toBe(
			false
		);
	});
});

describe('enterpriseValueFormDataSchema', () => {
	const base = { sharePrice: 50, sharesOutstanding: 1000000, cash: 1000000, debt: 2000000 };

	it('accepts valid input', () => {
		expect(enterpriseValueFormDataSchema.parse(base)).toEqual(base);
	});

	it('accepts all zeros', () => {
		const zeros = { sharePrice: 0, sharesOutstanding: 0, cash: 0, debt: 0 };

		expect(enterpriseValueFormDataSchema.safeParse(zeros).success).toBe(true);
	});

	it('accepts cash larger than market cap plus debt', () => {
		expect(enterpriseValueFormDataSchema.safeParse({ ...base, cash: 1e9 }).success).toBe(true);
	});

	it('coerces shares outstanding from a string', () => {
		expect(
			enterpriseValueFormDataSchema.parse({ ...base, sharesOutstanding: '1000' })
				.sharesOutstanding
		).toBe(1000);
	});

	it('rejects fractional shares outstanding', () => {
		expect(
			enterpriseValueFormDataSchema.safeParse({ ...base, sharesOutstanding: 1.5 }).success
		).toBe(false);
	});

	it('rejects fractional shares outstanding with the whole number message', () => {
		const result = enterpriseValueFormDataSchema.safeParse({ ...base, sharesOutstanding: 1.5 });

		expect(issueMessages(result)).toEqual(['Shares outstanding must be a whole number']);
	});

	itRejectsMissingFields(enterpriseValueFormDataSchema, base);
	itRejectsNegativeFields(enterpriseValueFormDataSchema, base, Object.keys(base));
});

describe('liquidationPriceFormDataSchema', () => {
	const base = { entryPrice: 100, leverageRatio: 10 };

	it('accepts valid input', () => {
		expect(liquidationPriceFormDataSchema.parse(base)).toEqual(base);
	});

	it.each([1, 125])('accepts a leverage of %d', (leverageRatio) => {
		expect(liquidationPriceFormDataSchema.safeParse({ ...base, leverageRatio }).success).toBe(
			true
		);
	});

	itRejectsMissingFields(liquidationPriceFormDataSchema, base);
	itRejectsNegativeFields(liquidationPriceFormDataSchema, base, Object.keys(base));

	// FINDING: a zero leverage divides by zero (-Infinity liquidation price)
	it('rejects a zero leverage', () => {
		expect(
			liquidationPriceFormDataSchema.safeParse({ ...base, leverageRatio: 0 }).success
		).toBe(false);
	});

	// FINDING: a leverage below 1 gives a negative liquidation price
	it('rejects a leverage below 1', () => {
		expect(
			liquidationPriceFormDataSchema.safeParse({ ...base, leverageRatio: 0.5 }).success
		).toBe(false);
	});

	// FINDING: a zero entry price gives a NaN price change percent
	it('rejects a zero entry price', () => {
		expect(liquidationPriceFormDataSchema.safeParse({ ...base, entryPrice: 0 }).success).toBe(
			false
		);
	});
});

describe('dividendYieldFormDataSchema', () => {
	const base = { dividendAmount: 0.5, distributionFrequency: 4, sharePrice: 50 };

	it('accepts valid input', () => {
		expect(dividendYieldFormDataSchema.parse(base)).toEqual(base);
	});

	it.each([
		['dividendAmount', 0],
		['distributionFrequency', 0],
	])('accepts a zero %s', (field, value) => {
		expect(dividendYieldFormDataSchema.safeParse({ ...base, [field]: value }).success).toBe(
			true
		);
	});

	it('coerces the distribution frequency from a select value', () => {
		expect(
			dividendYieldFormDataSchema.parse({ ...base, distributionFrequency: '12' })
				.distributionFrequency
		).toBe(12);
	});

	itRejectsMissingFields(dividendYieldFormDataSchema, base);
	itRejectsNegativeFields(dividendYieldFormDataSchema, base, Object.keys(base));

	// FINDING: a zero share price divides by zero (Infinity or NaN yield)
	it('rejects a zero share price', () => {
		expect(dividendYieldFormDataSchema.safeParse({ ...base, sharePrice: 0 }).success).toBe(
			false
		);
	});
});

describe('crosswindFormDataSchema', () => {
	const base = { runwayHeading: 60, windDirection: 90, windSpeed: 20 };
	const withGust = { ...base, gustSpeed: 30 };

	it('accepts valid input', () => {
		expect(crosswindFormDataSchema.parse(base)).toEqual(base);
		expect(crosswindFormDataSchema.parse(withGust)).toEqual(withGust);
	});

	itRejectsMissingFields(crosswindFormDataSchema, base);
	itRejectsNegativeFields(crosswindFormDataSchema, withGust, Object.keys(withGust));

	it.each([undefined, '', null])('treats a gust of %j as no gust', (gustSpeed) => {
		const result = crosswindFormDataSchema.safeParse({ ...base, gustSpeed });

		expect(result.success).toBe(true);
		expect(result.success && result.data.gustSpeed).toBeUndefined();
	});

	it.each(['runwayHeading', 'windDirection'])('accepts %s of 1 and 360', (field) => {
		expect(crosswindFormDataSchema.safeParse({ ...base, [field]: 1 }).success).toBe(true);
		expect(crosswindFormDataSchema.safeParse({ ...base, [field]: 360 }).success).toBe(true);
		expect(crosswindFormDataSchema.safeParse({ ...base, [field]: 87.5 }).success).toBe(true);
	});

	it.each([
		['runwayHeading', 'Runway heading'],
		['windDirection', 'Wind direction'],
	])('rejects %s of 0 and 360.1', (field, label) => {
		for (const value of [0, 360.1]) {
			const result = crosswindFormDataSchema.safeParse({ ...base, [field]: value });

			expect(issueFields(result)).toEqual([field]);
			expect(issueMessages(result)).toEqual([`${label} must be between 1 and 360`]);
		}
	});

	it('accepts a wind speed of 0 and 200 kt and rejects 200.1 kt', () => {
		expect(crosswindFormDataSchema.safeParse({ ...base, windSpeed: 0 }).success).toBe(true);
		expect(crosswindFormDataSchema.safeParse({ ...base, windSpeed: 200 }).success).toBe(true);

		const result = crosswindFormDataSchema.safeParse({ ...base, windSpeed: 200.1 });

		expect(issueFields(result)).toEqual(['windSpeed']);
		expect(issueMessages(result)).toEqual(['Wind speed cannot be greater than 200.00 kt']);
	});

	it.each([20, 15])('rejects a gust of %d kt with a 20 kt wind', (gustSpeed) => {
		const result = crosswindFormDataSchema.safeParse({ ...base, gustSpeed });

		expect(issueFields(result)).toEqual(['gustSpeed']);
		expect(issueMessages(result)).toEqual(['Gust speed must be greater than wind speed']);
	});

	it('accepts a gust of 200 kt and rejects a gust above 200 kt', () => {
		expect(crosswindFormDataSchema.safeParse({ ...base, gustSpeed: 200 }).success).toBe(true);

		const result = crosswindFormDataSchema.safeParse({ ...base, gustSpeed: 200.1 });

		expect(issueFields(result)).toContain('gustSpeed');
		expect(issueMessages(result)).toContain('Gust speed cannot be greater than 200.00 kt');
	});

	it('coerces numeric strings', () => {
		expect(
			crosswindFormDataSchema.parse({
				runwayHeading: '087',
				windDirection: '120',
				windSpeed: '12.5',
				gustSpeed: '25',
			})
		).toEqual({ runwayHeading: 87, windDirection: 120, windSpeed: 12.5, gustSpeed: 25 });
	});

	it('checks speed limits in base units and shows them in km/h', () => {
		const schema = createCrosswindFormDataSchema({ ...BASE_UNITS, speed: 'kmh' });

		// 200 kt × 1.852 = 370.4 km/h
		expect(schema.safeParse({ ...base, windSpeed: 370.4 }).success).toBe(true);

		const result = schema.safeParse({ ...base, windSpeed: 371 });

		expect(issueFields(result)).toEqual(['windSpeed']);
		expect(issueMessages(result)).toEqual(['Wind speed cannot be greater than 370.40 km/h']);
	});

	// The input shows 230.16 mph, which is above 200 kt; the form holds the unrounded value.
	it('accepts the form value of a 200 kt wind in mph', () => {
		const units = { ...BASE_UNITS, speed: 'mph' } as const;
		const formData = formDataFromBaseUnits(
			{ ...base, windSpeed: 200 },
			{ windSpeed: 'speed' },
			units
		);

		expect(createCrosswindFormDataSchema(units).safeParse(formData).success).toBe(true);
		expect(
			createCrosswindFormDataSchema(units).safeParse({ ...base, windSpeed: 230.16 }).success
		).toBe(false);
	});
});

describe('windTriangleFormDataSchema', () => {
	const base = { trueCourse: 90, trueAirspeed: 100, windDirection: 45, windSpeed: 20 };
	const CROSSWIND_MESSAGE =
		"The wind's crosswind component exceeds the true airspeed, so this course can't be flown";
	const WIND_MESSAGE = 'The wind is too strong: groundspeed would be zero or negative';

	it('accepts valid input', () => {
		expect(windTriangleFormDataSchema.parse(base)).toEqual(base);
	});

	itRejectsMissingFields(windTriangleFormDataSchema, base);
	itRejectsNegativeFields(windTriangleFormDataSchema, base, Object.keys(base));

	it.each(['trueCourse', 'windDirection'])('accepts %s of 1 and 360', (field) => {
		expect(windTriangleFormDataSchema.safeParse({ ...base, [field]: 1 }).success).toBe(true);
		expect(windTriangleFormDataSchema.safeParse({ ...base, [field]: 360 }).success).toBe(true);
	});

	it.each([
		['trueCourse', 'True course'],
		['windDirection', 'Wind direction'],
	])('rejects %s of 0 and 360.1', (field, label) => {
		for (const value of [0, 360.1]) {
			const result = windTriangleFormDataSchema.safeParse({ ...base, [field]: value });

			expect(issueFields(result)).toEqual([field]);
			expect(issueMessages(result)).toEqual([`${label} must be between 1 and 360`]);
		}
	});

	it('rejects a TAS of 0 with only the TAS message', () => {
		const result = windTriangleFormDataSchema.safeParse({ ...base, trueAirspeed: 0 });

		expect(issueFields(result)).toEqual(['trueAirspeed']);
		expect(issueMessages(result)).toEqual(['True airspeed must be greater than 0.00 kt']);
	});

	it('accepts a TAS of 600 kt and rejects 600.1 kt', () => {
		expect(windTriangleFormDataSchema.safeParse({ ...base, trueAirspeed: 600 }).success).toBe(
			true
		);

		const result = windTriangleFormDataSchema.safeParse({ ...base, trueAirspeed: 600.1 });

		expect(issueFields(result)).toEqual(['trueAirspeed']);
		expect(issueMessages(result)).toEqual(['True airspeed cannot be greater than 600.00 kt']);
	});

	it('accepts a wind speed of 0 and 200 kt and rejects 200.1 kt', () => {
		const fast = { ...base, trueAirspeed: 600 };

		expect(windTriangleFormDataSchema.safeParse({ ...base, windSpeed: 0 }).success).toBe(true);
		expect(windTriangleFormDataSchema.safeParse({ ...fast, windSpeed: 200 }).success).toBe(
			true
		);

		const result = windTriangleFormDataSchema.safeParse({ ...fast, windSpeed: 200.1 });

		expect(issueFields(result)).toEqual(['windSpeed']);
		expect(issueMessages(result)).toEqual(['Wind speed cannot be greater than 200.00 kt']);
	});

	it('coerces numeric strings', () => {
		expect(
			windTriangleFormDataSchema.parse({
				trueCourse: '090',
				trueAirspeed: '100',
				windDirection: '045',
				windSpeed: '20.5',
			})
		).toEqual({ trueCourse: 90, trueAirspeed: 100, windDirection: 45, windSpeed: 20.5 });
	});

	// sin 90° = 1, so the crosswind component is the full wind speed.
	it('rejects a crosswind component above the TAS on windSpeed', () => {
		const result = windTriangleFormDataSchema.safeParse({
			trueCourse: 360,
			trueAirspeed: 100,
			windDirection: 90,
			windSpeed: 150,
		});

		expect(issueFields(result)).toEqual(['windSpeed']);
		expect(issueMessages(result)).toEqual([CROSSWIND_MESSAGE]);
	});

	it.each([
		{ case: 'a headwind equal to the TAS', tc: 90, wd: 90, ws: 100 },
		{ case: 'a headwind above the TAS', tc: 90, wd: 90, ws: 120 },
		{ case: 'a pure crosswind equal to the TAS', tc: 360, wd: 90, ws: 100 },
	])('rejects $case (groundspeed ≤ 0) on windSpeed', ({ tc, wd, ws }) => {
		const result = windTriangleFormDataSchema.safeParse({
			trueCourse: tc,
			trueAirspeed: 100,
			windDirection: wd,
			windSpeed: ws,
		});

		expect(issueFields(result)).toEqual(['windSpeed']);
		expect(issueMessages(result)).toEqual([WIND_MESSAGE]);
	});

	// GS = 0 + 100·cos 45° > 0: heading at 90° to the course, carried along by the tailwind.
	it('accepts a crosswind component equal to the TAS with a tailwind', () => {
		const result = windTriangleFormDataSchema.safeParse({
			trueCourse: 360,
			trueAirspeed: 100 * Math.SQRT1_2,
			windDirection: 135,
			windSpeed: 100,
		});

		expect(result.success).toBe(true);
	});

	describe('in km/h', () => {
		const schema = createWindTriangleFormDataSchema({ ...BASE_UNITS, speed: 'kmh' });
		// 100 kt = 185.2 km/h, 20 kt = 37.04 km/h
		const kmhBase = { ...base, trueAirspeed: 185.2, windSpeed: 37.04 };

		it('accepts valid input', () => {
			expect(schema.safeParse(kmhBase).success).toBe(true);
		});

		it('checks the limits in base units and shows them in km/h', () => {
			// 600 kt = 1111.2 km/h, 200 kt = 370.4 km/h
			expect(schema.safeParse({ ...kmhBase, trueAirspeed: 1111.2 }).success).toBe(true);
			expect(issueMessages(schema.safeParse({ ...kmhBase, trueAirspeed: 0 }))).toEqual([
				'True airspeed must be greater than 0.00 km/h',
			]);
			expect(issueMessages(schema.safeParse({ ...kmhBase, trueAirspeed: 1112 }))).toEqual([
				'True airspeed cannot be greater than 1,111.20 km/h',
			]);

			const fast = { ...kmhBase, trueAirspeed: 1111.2 };

			expect(schema.safeParse({ ...fast, windSpeed: 370.4 }).success).toBe(true);
			expect(issueMessages(schema.safeParse({ ...fast, windSpeed: 371 }))).toEqual([
				'Wind speed cannot be greater than 370.40 km/h',
			]);
		});

		it('rejects unsolvable winds with the same messages', () => {
			const crosswind = schema.safeParse({
				trueCourse: 360,
				trueAirspeed: 185.2,
				windDirection: 90,
				windSpeed: 277.8,
			});
			const headwind = schema.safeParse({
				trueCourse: 90,
				trueAirspeed: 185.2,
				windDirection: 90,
				windSpeed: 185.2,
			});

			expect(issueMessages(crosswind)).toEqual([CROSSWIND_MESSAGE]);
			expect(issueMessages(headwind)).toEqual([WIND_MESSAGE]);
		});
	});
});

describe('densityAltitudeFormDataSchema', () => {
	const base = { fieldElevation: 5000, qnh: 1013.25, outsideAirTemperature: 30 };

	it('accepts valid input', () => {
		expect(densityAltitudeFormDataSchema.parse(base)).toEqual(base);
	});

	itRejectsMissingFields(densityAltitudeFormDataSchema, base);

	it('accepts a negative elevation and temperature', () => {
		const input = { fieldElevation: -1200, qnh: 1020, outsideAirTemperature: -25.5 };

		expect(densityAltitudeFormDataSchema.parse(input)).toEqual(input);
	});

	it.each([
		['fieldElevation', -1500, -1500.1, 'Field elevation cannot be lower than -1,500 ft'],
		['qnh', 900, 899.99, 'QNH cannot be lower than 900.00 hPa'],
		[
			'outsideAirTemperature',
			-60,
			-60.01,
			'Outside air temperature cannot be lower than -60.00 °C',
		],
		['fieldElevation', 20000, 20000.1, 'Field elevation cannot be greater than 20,000 ft'],
		['qnh', 1100, 1100.01, 'QNH cannot be greater than 1100.00 hPa'],
		[
			'outsideAirTemperature',
			60,
			60.01,
			'Outside air temperature cannot be greater than 60.00 °C',
		],
	])('accepts %s of %d and rejects %d', (field, limit, beyond, message) => {
		expect(densityAltitudeFormDataSchema.safeParse({ ...base, [field]: limit }).success).toBe(
			true
		);

		const result = densityAltitudeFormDataSchema.safeParse({ ...base, [field]: beyond });

		expect(issueFields(result)).toEqual([field]);
		expect(issueMessages(result)).toEqual([message]);
	});

	it('coerces numeric strings', () => {
		expect(
			densityAltitudeFormDataSchema.parse({
				fieldElevation: '-500',
				qnh: '1013.25',
				outsideAirTemperature: '-5',
			})
		).toEqual({ fieldElevation: -500, qnh: 1013.25, outsideAirTemperature: -5 });
	});

	describe('in m, inHg and °F', () => {
		const units = { ...BASE_UNITS, altitude: 'm', pressure: 'inhg', temperature: 'f' } as const;
		const schema = createDensityAltitudeFormDataSchema(units);
		// 1524 m = 5000 ft, 29.92 inHg ≈ 1013.21 hPa, 86 °F = 30 °C
		const userBase = { fieldElevation: 1524, qnh: 29.92, outsideAirTemperature: 86 };

		it('accepts valid input', () => {
			expect(schema.safeParse(userBase).success).toBe(true);
		});

		// −1500 ft = −457.2 m, 20000 ft = 6096 m, 900 hPa ≈ 26.577 inHg, 1100 hPa ≈ 32.483 inHg,
		// −60 °C = −76 °F, 60 °C = 140 °F. Shown limits are rounded inwards.
		it.each([
			['fieldElevation', -457, -458, 'Field elevation cannot be lower than -457 m'],
			['fieldElevation', 6096, 6097, 'Field elevation cannot be greater than 6,096 m'],
			['qnh', 26.58, 26.57, 'QNH cannot be lower than 26.58 inHg'],
			['qnh', 32.48, 32.49, 'QNH cannot be greater than 32.48 inHg'],
			[
				'outsideAirTemperature',
				-76,
				-76.1,
				'Outside air temperature cannot be lower than -76.00 °F',
			],
			[
				'outsideAirTemperature',
				140,
				140.1,
				'Outside air temperature cannot be greater than 140.00 °F',
			],
		])('accepts %s of %d and rejects %d', (field, limit, beyond, message) => {
			expect(schema.safeParse({ ...userBase, [field]: limit }).success).toBe(true);

			const result = schema.safeParse({ ...userBase, [field]: beyond });

			expect(issueFields(result)).toEqual([field]);
			expect(issueMessages(result)).toEqual([message]);
		});

		it('accepts the form values of the limits set from base units', () => {
			for (const baseValues of [
				{ fieldElevation: -1500, qnh: 900, outsideAirTemperature: -60 },
				{ fieldElevation: 20000, qnh: 1100, outsideAirTemperature: 60 },
			]) {
				const formData = formDataFromBaseUnits(
					baseValues,
					{
						fieldElevation: 'altitude',
						qnh: 'pressure',
						outsideAirTemperature: 'temperature',
					},
					units
				);

				expect(schema.safeParse(formData).success).toBe(true);
			}
		});
	});
});

describe('createFuelPlanningFormDataSchema', () => {
	const base = { fuelBurnRate: 30, flightTime: 60, reserveTime: 30, fuelType: 'avgas' };
	const schemaIn = (fuel: 'l' | 'usgal' | 'kg' | 'lb') =>
		createFuelPlanningFormDataSchema({ ...BASE_UNITS, fuel });

	it('accepts valid input', () => {
		expect(fuelPlanningFormDataSchema.parse({ ...base, taxiFuel: 5, extraFuel: 10 })).toEqual({
			...base,
			taxiFuel: 5,
			extraFuel: 10,
		});
	});

	itRejectsMissingFields(fuelPlanningFormDataSchema, base);

	it('treats missing, empty and null taxi and extra fuel as none', () => {
		for (const value of [undefined, '', null]) {
			const result = fuelPlanningFormDataSchema.parse({
				...base,
				taxiFuel: value,
				extraFuel: value,
			});

			expect(result.taxiFuel).toBeUndefined();
			expect(result.extraFuel).toBeUndefined();
		}
	});

	it('accepts zero taxi and extra fuel', () => {
		expect(
			fuelPlanningFormDataSchema.parse({ ...base, taxiFuel: 0, extraFuel: 0 })
		).toMatchObject({ taxiFuel: 0, extraFuel: 0 });
	});

	itRejectsNegativeFields(fuelPlanningFormDataSchema, { ...base, taxiFuel: 0, extraFuel: 0 }, [
		'flightTime',
		'reserveTime',
		'taxiFuel',
		'extraFuel',
	]);

	it('shows the negative fuel message', () => {
		expect(
			issueMessages(fuelPlanningFormDataSchema.safeParse({ ...base, taxiFuel: -1 }))
		).toEqual(['Taxi fuel cannot be negative']);
	});

	it('rejects a burn rate of 0 with one issue', () => {
		const result = fuelPlanningFormDataSchema.safeParse({ ...base, fuelBurnRate: 0 });

		expect(issueMessages(result)).toEqual(['Fuel burn rate must be greater than 0']);
	});

	it('accepts a flight time of 24 h and rejects more', () => {
		expect(fuelPlanningFormDataSchema.safeParse({ ...base, flightTime: 1440 }).success).toBe(
			true
		);
		expect(
			issueMessages(fuelPlanningFormDataSchema.safeParse({ ...base, flightTime: 1441 }))
		).toEqual(['Flight time cannot be greater than 24 h']);
	});

	it('accepts a reserve of 180 min and rejects more', () => {
		expect(fuelPlanningFormDataSchema.safeParse({ ...base, reserveTime: 180 }).success).toBe(
			true
		);
		expect(
			issueMessages(fuelPlanningFormDataSchema.safeParse({ ...base, reserveTime: 181 }))
		).toEqual(['Reserve time cannot be greater than 180 min']);
	});

	it.each([
		['fuelBurnRate', 'Fuel burn rate cannot be greater than 10,000.00 L/h'],
		['taxiFuel', 'Taxi fuel cannot be greater than 10,000.00 L'],
		['extraFuel', 'Extra fuel cannot be greater than 10,000.00 L'],
	])('accepts 10,000 L for %s and rejects more', (field, message) => {
		expect(fuelPlanningFormDataSchema.safeParse({ ...base, [field]: 10000 }).success).toBe(
			true
		);

		const result = fuelPlanningFormDataSchema.safeParse({ ...base, [field]: 10001 });

		expect(issueFields(result)).toEqual([field]);
		expect(issueMessages(result)).toEqual([message]);
	});

	// 10,000 L ÷ 3.785411784 L/US gal = 2,641.7205 US gal
	it('shows the limits in US gal', () => {
		const schema = schemaIn('usgal');

		expect(
			schema.safeParse({ ...base, fuelBurnRate: 2641.72, taxiFuel: 2641.72 }).success
		).toBe(true);
		expect(
			issueMessages(schema.safeParse({ ...base, fuelBurnRate: 2641.73, taxiFuel: 2641.73 }))
		).toEqual([
			'Fuel burn rate cannot be greater than 2,641.72 US gal/h',
			'Taxi fuel cannot be greater than 2,641.72 US gal',
		]);
	});

	// 10,000 L × 0.7189586 kg/L (AVGAS) = 7,189.586 kg; × 0.8004405 kg/L (Jet A) = 8,004.405 kg
	it('shows the limit in kg for the selected fuel type', () => {
		const schema = schemaIn('kg');

		expect(schema.safeParse({ ...base, fuelBurnRate: 7189.58 }).success).toBe(true);
		expect(issueMessages(schema.safeParse({ ...base, fuelBurnRate: 7189.59 }))).toEqual([
			'Fuel burn rate cannot be greater than 7,189.58 kg/h',
		]);

		const jetA = { ...base, fuelType: 'jetA' };

		expect(schema.safeParse({ ...jetA, fuelBurnRate: 7189.59 }).success).toBe(true);
		expect(schema.safeParse({ ...jetA, fuelBurnRate: 8004.4 }).success).toBe(true);
		expect(issueMessages(schema.safeParse({ ...jetA, fuelBurnRate: 8004.41 }))).toEqual([
			'Fuel burn rate cannot be greater than 8,004.40 kg/h',
		]);
	});

	// 10,000 L ÷ 3.785411784 × 6 lb/US gal = 15,850.323 lb of AVGAS
	it('shows the limit in lb', () => {
		const schema = schemaIn('lb');

		expect(schema.safeParse({ ...base, extraFuel: 15850.32 }).success).toBe(true);
		expect(issueMessages(schema.safeParse({ ...base, extraFuel: 15850.33 }))).toEqual([
			'Extra fuel cannot be greater than 15,850.32 lb',
		]);
	});

	it('accepts imported values at the limit in every fuel unit and type', () => {
		for (const fuel of ['l', 'usgal', 'kg', 'lb'] as const) {
			for (const fuelType of ['avgas', 'jetA']) {
				const stored = { ...base, fuelType, fuelBurnRate: 10000, taxiFuel: 10000 };
				const formData = formDataFromBaseUnits(
					stored,
					{ fuelBurnRate: 'fuel', taxiFuel: 'fuel' },
					{ ...BASE_UNITS, fuel },
					getFuelUnitContext
				);

				expect(schemaIn(fuel).safeParse(formData).success).toBe(true);
			}
		}
	});

	it('rejects an unknown fuel type with one issue, also with mass units', () => {
		for (const fuel of ['l', 'kg', 'lb'] as const) {
			const result = schemaIn(fuel).safeParse({ ...base, fuelType: 'diesel' });

			expect(issueFields(result)).toEqual(['fuelType']);
			expect(issueMessages(result)).toEqual(['Fuel type must be AVGAS or Jet A']);
		}
	});

	it('reports an infinite value once', () => {
		for (const field of ['fuelBurnRate', 'taxiFuel']) {
			const result = schemaIn('kg').safeParse({ ...base, [field]: '1e400' });

			expect(issueFields(result)).toEqual([field]);
			expect(issueMessages(result)[0]).toMatch(/has to be a finite number$/);
		}
	});

	it('does not check a raw optional value skipped after an earlier issue', () => {
		const result = schemaIn('kg').safeParse({ ...base, fuelBurnRate: 0, taxiFuel: '1e400' });

		expect(issueMessages(result)).toEqual(['Fuel burn rate must be greater than 0']);
	});

	// Zod 3.22 z.preprocess skips its inner schema once any earlier field has an issue.
	it.fails('BUG: reports an invalid taxi fuel together with an invalid burn rate', () => {
		const result = fuelPlanningFormDataSchema.safeParse({
			...base,
			fuelBurnRate: 0,
			taxiFuel: -1,
		});

		expect(issueFields(result)).toEqual(['fuelBurnRate', 'taxiFuel']);
	});

	it('coerces numeric strings', () => {
		expect(
			fuelPlanningFormDataSchema.parse({
				fuelBurnRate: '30.5',
				flightTime: '90',
				reserveTime: '45',
				taxiFuel: '5',
				extraFuel: '',
				fuelType: 'jetA',
			})
		).toEqual({
			fuelBurnRate: 30.5,
			flightTime: 90,
			reserveTime: 45,
			taxiFuel: 5,
			extraFuel: undefined,
			fuelType: 'jetA',
		});
	});
});

describe('trueAirspeedFormDataSchema', () => {
	const base = { calibratedAirspeed: 120, pressureAltitude: 5000, outsideAirTemperature: 5 };
	const MACH_MESSAGE =
		'Calibrated airspeed gives Mach 1 or more at this pressure altitude; only subsonic speeds are supported';

	it('accepts valid input', () => {
		expect(trueAirspeedFormDataSchema.parse(base)).toEqual(base);
	});

	itRejectsMissingFields(trueAirspeedFormDataSchema, base);

	it('accepts a negative pressure altitude and temperature', () => {
		const input = {
			calibratedAirspeed: 90,
			pressureAltitude: -1000,
			outsideAirTemperature: -40,
		};

		expect(trueAirspeedFormDataSchema.parse(input)).toEqual(input);
	});

	it('rejects a CAS of 0', () => {
		const result = trueAirspeedFormDataSchema.safeParse({ ...base, calibratedAirspeed: 0 });

		expect(issueFields(result)).toEqual(['calibratedAirspeed']);
		expect(issueMessages(result)).toEqual(['Calibrated airspeed must be greater than 0.00 kt']);
	});

	it.each([
		['calibratedAirspeed', 400, 400.01, 'Calibrated airspeed cannot be greater than 400.00 kt'],
		['pressureAltitude', -1500, -1501, 'Pressure altitude cannot be lower than -1,500 ft'],
		['pressureAltitude', 36000, 36001, 'Pressure altitude cannot be greater than 36,000 ft'],
		[
			'outsideAirTemperature',
			-70,
			-70.01,
			'Outside air temperature cannot be lower than -70.00 °C',
		],
		[
			'outsideAirTemperature',
			60,
			60.01,
			'Outside air temperature cannot be greater than 60.00 °C',
		],
	])('accepts %s of %d and rejects %d', (field, limit, beyond, message) => {
		expect(trueAirspeedFormDataSchema.safeParse({ ...base, [field]: limit }).success).toBe(
			true
		);

		const result = trueAirspeedFormDataSchema.safeParse({ ...base, [field]: beyond });

		expect(issueFields(result)).toEqual([field]);
		expect(issueMessages(result)).toEqual([message]);
	});

	// Mach 1 is at CAS 342.274 kt at 36,000 ft and 389.964 kt at 30,000 ft (Aviation Formulary).
	it.each([
		{ pressureAltitude: 36000, accepted: 342, rejected: 343 },
		{ pressureAltitude: 30000, accepted: 389, rejected: 390 },
	])(
		'accepts $accepted kt and rejects $rejected kt at $pressureAltitude ft',
		({ pressureAltitude, accepted, rejected }) => {
			const parse = (calibratedAirspeed: number) =>
				trueAirspeedFormDataSchema.safeParse({
					...base,
					calibratedAirspeed,
					pressureAltitude,
				});

			expect(parse(accepted).success).toBe(true);
			expect(issueFields(parse(rejected))).toEqual(['calibratedAirspeed']);
			expect(issueMessages(parse(rejected))).toEqual([MACH_MESSAGE]);
		}
	);

	it('accepts the maximum CAS at 25,000 ft (Mach 0.934)', () => {
		const input = { ...base, calibratedAirspeed: 400, pressureAltitude: 25000 };

		expect(trueAirspeedFormDataSchema.safeParse(input).success).toBe(true);
	});

	it.each([
		{
			input: { calibratedAirspeed: 450, pressureAltitude: 36000 },
			field: 'calibratedAirspeed',
			message: 'Calibrated airspeed cannot be greater than 400.00 kt',
		},
		{
			input: { calibratedAirspeed: -500, pressureAltitude: 36000 },
			field: 'calibratedAirspeed',
			message: 'Calibrated airspeed must be greater than 0.00 kt',
		},
		{
			input: { calibratedAirspeed: 343, pressureAltitude: 40000 },
			field: 'pressureAltitude',
			message: 'Pressure altitude cannot be greater than 36,000 ft',
		},
	])("doesn't add the Mach message when $field already failed", ({ input, field, message }) => {
		const result = trueAirspeedFormDataSchema.safeParse({ ...base, ...input });

		expect(issueFields(result)).toEqual([field]);
		expect(issueMessages(result)).toEqual([message]);
	});

	it('coerces numeric strings', () => {
		expect(
			trueAirspeedFormDataSchema.parse({
				calibratedAirspeed: '150.5',
				pressureAltitude: '-500',
				outsideAirTemperature: '-5',
			})
		).toEqual({ calibratedAirspeed: 150.5, pressureAltitude: -500, outsideAirTemperature: -5 });
	});

	describe('in km/h, m and °F', () => {
		const units = { ...BASE_UNITS, speed: 'kmh', altitude: 'm', temperature: 'f' } as const;
		const schema = createTrueAirspeedFormDataSchema(units);
		// 222.24 km/h = 120 kt, 1524 m = 5000 ft, 41 °F = 5 °C
		const userBase = {
			calibratedAirspeed: 222.24,
			pressureAltitude: 1524,
			outsideAirTemperature: 41,
		};

		it('accepts valid input', () => {
			expect(schema.safeParse(userBase).success).toBe(true);
		});

		// 400 kt = 740.8 km/h, −1500 ft = −457.2 m, 36000 ft = 10972.8 m, −70 °C = −94 °F,
		// 60 °C = 140 °F. Shown limits are rounded inwards.
		it.each([
			[
				'calibratedAirspeed',
				740.8,
				740.81,
				'Calibrated airspeed cannot be greater than 740.80 km/h',
			],
			['pressureAltitude', -457, -458, 'Pressure altitude cannot be lower than -457 m'],
			['pressureAltitude', 10972, 10973, 'Pressure altitude cannot be greater than 10,972 m'],
			[
				'outsideAirTemperature',
				-94,
				-94.01,
				'Outside air temperature cannot be lower than -94.00 °F',
			],
			[
				'outsideAirTemperature',
				140,
				140.01,
				'Outside air temperature cannot be greater than 140.00 °F',
			],
		])('accepts %s of %d and rejects %d', (field, limit, beyond, message) => {
			expect(schema.safeParse({ ...userBase, [field]: limit }).success).toBe(true);

			const result = schema.safeParse({ ...userBase, [field]: beyond });

			expect(issueFields(result)).toEqual([field]);
			expect(issueMessages(result)).toEqual([message]);
		});

		// 633 km/h ≈ 341.8 kt and 636 km/h ≈ 343.4 kt; Mach 1 is at about 342.3 kt here.
		it('checks the Mach number in the user units', () => {
			const parse = (calibratedAirspeed: number) =>
				schema.safeParse({ ...userBase, calibratedAirspeed, pressureAltitude: 10972 });

			expect(parse(633).success).toBe(true);
			expect(issueMessages(parse(636))).toEqual([MACH_MESSAGE]);
		});

		it('accepts the form values of the limits set from base units', () => {
			for (const baseValues of [
				{ calibratedAirspeed: 400, pressureAltitude: -1500, outsideAirTemperature: -70 },
				{ calibratedAirspeed: 300, pressureAltitude: 36000, outsideAirTemperature: 60 },
			]) {
				const formData = formDataFromBaseUnits(
					baseValues,
					{
						calibratedAirspeed: 'speed',
						pressureAltitude: 'altitude',
						outsideAirTemperature: 'temperature',
					},
					units
				);

				expect(schema.safeParse(formData).success).toBe(true);
			}
		});
	});
});

describe('timeSpeedDistanceFormDataSchema', () => {
	const schema = timeSpeedDistanceFormDataSchema;
	const schemaIn = (units: Partial<typeof BASE_UNITS>) =>
		createTimeSpeedDistanceFormDataSchema({ ...BASE_UNITS, ...units });

	const bases = {
		distance: { solveFor: 'distance', groundspeed: 120, time: 105 },
		groundspeed: { solveFor: 'groundspeed', distance: 270, time: 180 },
		time: { solveFor: 'time', distance: 210, groundspeed: 140 },
	} as const;

	const givenFields = {
		distance: ['groundspeed', 'time'],
		groundspeed: ['distance', 'time'],
		time: ['distance', 'groundspeed'],
	} as const;

	const fieldNames = { distance: 'Distance', groundspeed: 'Groundspeed', time: 'Time' };

	describe.each(['distance', 'groundspeed', 'time'] as const)('solving for %s', (solveFor) => {
		const base = bases[solveFor];

		it('accepts valid input and outputs the solved field as null', () => {
			expect(schema.parse(base)).toEqual({
				distance: null,
				groundspeed: null,
				time: null,
				...base,
				[solveFor]: null,
			});
		});

		it.each([undefined, '', null, -1, 1e9, 'abc', 'Infinity'])(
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

		it.each(givenFields[solveFor])('rejects a given %s of 0 or less', (field) => {
			for (const value of [0, -1]) {
				const result = schema.safeParse({ ...base, [field]: value });

				expect(issueFields(result)).toEqual([field]);
			}
		});

		it('reports both given fields when both are invalid', () => {
			const [first, second] = givenFields[solveFor];
			const result = schema.safeParse({ ...base, [first]: 0, [second]: 'abc' });

			expect(issueFields(result)).toEqual([first, second]);
		});
	});

	it('shows the minimum messages', () => {
		expect(issueMessages(schema.safeParse({ ...bases.time, distance: 0 }))).toEqual([
			'Distance must be greater than 0.00 NM',
		]);
		expect(issueMessages(schema.safeParse({ ...bases.time, groundspeed: 0 }))).toEqual([
			'Groundspeed must be greater than 0.00 kt',
		]);
		expect(issueMessages(schema.safeParse({ ...bases.distance, time: 0 }))).toEqual([
			'Time must be greater than 0',
		]);
	});

	it('rejects a non-numeric given value', () => {
		expect(issueMessages(schema.safeParse({ ...bases.time, distance: 'abc' }))).toEqual([
			'Distance has to be a number',
		]);
	});

	// 10,000 NM = 18,520 km (× 1.852) = 11,507.794 SM (× 1852 / 1609.344).
	it.each([
		['nm', 10000, 10000.01, '10,000.00 NM'],
		['km', 18520, 18520.01, '18,520.00 km'],
		['sm', 11507.79, 11507.8, '11,507.79 SM'],
	] as const)('accepts a given distance at the limit in %s', (distance, atLimit, over, shown) => {
		// 10,000 NM at 1,000 kt is 600 min, within the time limit.
		const input = { solveFor: 'time', groundspeed: 1000 };

		expect(schemaIn({ distance }).safeParse({ ...input, distance: atLimit }).success).toBe(
			true
		);
		expect(
			issueMessages(schemaIn({ distance }).safeParse({ ...input, distance: over }))
		).toEqual([`Distance cannot be greater than ${shown}`]);
	});

	// 1,000 kt = 1,852 km/h = 1,150.779 mph = 514.444 m/s.
	it.each([
		['kt', 1000, 1000.01, '1,000.00 kt'],
		['kmh', 1852, 1852.01, '1,852.00 km/h'],
		['mph', 1150.77, 1150.78, '1,150.77 mph'],
	] as const)('accepts a given groundspeed at the limit in %s', (speed, atLimit, over, shown) => {
		const input = { solveFor: 'distance', time: 60 };

		expect(schemaIn({ speed }).safeParse({ ...input, groundspeed: atLimit }).success).toBe(
			true
		);
		expect(
			issueMessages(schemaIn({ speed }).safeParse({ ...input, groundspeed: over }))
		).toEqual([`Groundspeed cannot be greater than ${shown}`]);
	});

	it('accepts a given time of 24 h and rejects more', () => {
		const input = { solveFor: 'distance', groundspeed: 1 };

		expect(schema.safeParse({ ...input, time: 1440 }).success).toBe(true);
		expect(issueMessages(schema.safeParse({ ...input, time: 1440.01 }))).toEqual([
			'Time cannot be greater than 24 h',
		]);
	});

	describe('the solved value', () => {
		// 500 kt × 1,200 min / 60 = 10,000 NM.
		it.each([
			['nm', '10,000.00 NM'],
			['km', '18,520.00 km'],
			['sm', '11,507.79 SM'],
		] as const)('accepts a distance at its limit and rejects more in %s', (distance, shown) => {
			const input = { solveFor: 'distance', groundspeed: 500 };

			expect(schemaIn({ distance }).safeParse({ ...input, time: 1200 }).success).toBe(true);

			const result = schemaIn({ distance }).safeParse({ ...input, time: 1200.01 });

			expect(issueFields(result)).toEqual(['solveFor']);
			expect(issueMessages(result)).toEqual([`The resulting distance would exceed ${shown}`]);
		});

		// 60 × 1,000 NM / 60 min = 1,000 kt.
		it.each([
			['kt', '1,000.00 kt'],
			['kmh', '1,852.00 km/h'],
			['mph', '1,150.77 mph'],
			['ms', '514.44 m/s'],
		] as const)('accepts a groundspeed at its limit and rejects more in %s', (speed, shown) => {
			const input = { solveFor: 'groundspeed', time: 60 };

			expect(schemaIn({ speed }).safeParse({ ...input, distance: 1000 }).success).toBe(true);

			const result = schemaIn({ speed }).safeParse({ ...input, distance: 1000.01 });

			expect(issueFields(result)).toEqual(['solveFor']);
			expect(issueMessages(result)).toEqual([
				`The resulting groundspeed would exceed ${shown}`,
			]);
		});

		// 60 × 2,400 NM / 100 kt = 1,440 min.
		it('accepts a time of 24 h and rejects more', () => {
			const input = { solveFor: 'time', groundspeed: 100 };

			expect(schema.safeParse({ ...input, distance: 2400 }).success).toBe(true);

			const result = schema.safeParse({ ...input, distance: 2400.01 });

			expect(issueFields(result)).toEqual(['solveFor']);
			expect(issueMessages(result)).toEqual(['The resulting time would exceed 24 h']);
		});

		// 926 km/h = 500 kt.
		it('is checked in base units', () => {
			const input = { solveFor: 'distance', groundspeed: 926 };

			expect(
				schemaIn({ speed: 'kmh', distance: 'km' }).safeParse({ ...input, time: 1200 })
					.success
			).toBe(true);
			expect(
				schemaIn({ speed: 'kmh', distance: 'km' }).safeParse({ ...input, time: 1201 })
					.success
			).toBe(false);
		});

		it('is not checked when a given field already failed', () => {
			const result = schema.safeParse({
				solveFor: 'distance',
				groundspeed: 1000.01,
				time: 1440,
			});

			expect(issueFields(result)).toEqual(['groundspeed']);
		});
	});

	it('accepts imported values at the limits in every distance and speed unit', () => {
		const unitFields = { distance: 'distance', groundspeed: 'speed' } as const;

		for (const distance of ['nm', 'km', 'sm'] as const) {
			for (const speed of ['kt', 'kmh', 'mph', 'ms'] as const) {
				const units = { ...BASE_UNITS, distance, speed };
				const stored = { solveFor: 'time', distance: 10000, groundspeed: 1000, time: null };

				expect(
					schemaIn(units).safeParse(formDataFromBaseUnits(stored, unitFields, units))
						.success
				).toBe(true);
			}
		}
	});

	it('rejects an unknown solveFor with one issue', () => {
		const result = schema.safeParse({ ...bases.time, solveFor: 'fuel' });

		expect(issueFields(result)).toEqual(['solveFor']);
		expect(issueMessages(result)).toEqual(['Solve for must be distance, groundspeed or time']);
	});

	it('rejects a missing solveFor', () => {
		const result = schema.safeParse({ distance: 210, groundspeed: 140 });

		expect(issueFields(result)).toEqual(['solveFor']);
	});

	it('coerces numeric strings', () => {
		expect(
			schema.parse({ solveFor: 'time', distance: '210', groundspeed: '140.5', time: '' })
		).toEqual({ solveFor: 'time', distance: 210, groundspeed: 140.5, time: null });
	});
});

describe('headingFormDataSchema', () => {
	const base = { trueHeading: 88, variation: 10, variationDirection: 'east' };
	const withCorrection = { ...base, deviationCorrection: -4 };

	it('accepts valid input', () => {
		expect(headingFormDataSchema.parse(base)).toEqual(base);
		expect(headingFormDataSchema.parse(withCorrection)).toEqual(withCorrection);
		expect(headingFormDataSchema.parse({ ...base, variationDirection: 'west' })).toEqual({
			...base,
			variationDirection: 'west',
		});
	});

	itRejectsMissingFields(headingFormDataSchema, base);

	it('accepts a true heading of 1 and 360', () => {
		expect(headingFormDataSchema.safeParse({ ...base, trueHeading: 1 }).success).toBe(true);
		expect(headingFormDataSchema.safeParse({ ...base, trueHeading: 360 }).success).toBe(true);
	});

	it.each([0, 360.01])('rejects a true heading of %d', (trueHeading) => {
		const result = headingFormDataSchema.safeParse({ ...base, trueHeading });

		expect(issueFields(result)).toEqual(['trueHeading']);
		expect(issueMessages(result)).toEqual(['True heading must be between 1 and 360']);
	});

	it('accepts a variation of 0 and 180', () => {
		expect(headingFormDataSchema.safeParse({ ...base, variation: 0 }).success).toBe(true);
		expect(headingFormDataSchema.safeParse({ ...base, variation: 180 }).success).toBe(true);
	});

	it.each([
		[-0.01, 'Variation cannot be negative'],
		[180.01, 'Variation cannot be greater than 180°'],
	])('rejects a variation of %d', (variation, message) => {
		const result = headingFormDataSchema.safeParse({ ...base, variation });

		expect(issueFields(result)).toEqual(['variation']);
		expect(issueMessages(result)).toEqual([message]);
	});

	it.each(['north', 'E', ''])('rejects a variation direction of %j', (variationDirection) => {
		const result = headingFormDataSchema.safeParse({ ...base, variationDirection });

		expect(issueFields(result)).toEqual(['variationDirection']);
		expect(issueMessages(result)).toEqual(['Variation must be East or West']);
	});

	it.each([undefined, '', null])('treats a correction of %j as none', (deviationCorrection) => {
		const result = headingFormDataSchema.safeParse({ ...base, deviationCorrection });

		expect(result.success).toBe(true);
		expect(result.success && result.data.deviationCorrection).toBeUndefined();
	});

	it.each([-20, 0, 20])('accepts a correction of %d', (deviationCorrection) => {
		expect(headingFormDataSchema.parse({ ...base, deviationCorrection })).toEqual({
			...base,
			deviationCorrection,
		});
	});

	it.each([-20.01, 20.01])('rejects a correction of %d', (deviationCorrection) => {
		const result = headingFormDataSchema.safeParse({ ...base, deviationCorrection });

		expect(issueFields(result)).toEqual(['deviationCorrection']);
		expect(issueMessages(result)).toEqual([
			'Deviation correction must be between -20° and +20°',
		]);
	});

	// Zod 3.22 z.preprocess skips its inner schema once any earlier field has an issue.
	it.fails('BUG: reports an invalid correction together with an invalid true heading', () => {
		const result = headingFormDataSchema.safeParse({
			...base,
			trueHeading: 0,
			deviationCorrection: 30,
		});

		expect(issueFields(result)).toEqual(['trueHeading', 'deviationCorrection']);
	});

	it('coerces numeric strings', () => {
		expect(
			headingFormDataSchema.parse({
				trueHeading: '088',
				variation: '10.5',
				variationDirection: 'west',
				deviationCorrection: '-4',
			})
		).toEqual({
			trueHeading: 88,
			variation: 10.5,
			variationDirection: 'west',
			deviationCorrection: -4,
		});
	});
});

describe('cloudBaseFormDataSchema', () => {
	const base = { temperature: 15, dewPoint: 5 };
	const withElevation = { ...base, elevation: 1000 };
	const mslMessage = 'The resulting cloud base would exceed 60,000 ft MSL';

	it('accepts valid input', () => {
		expect(cloudBaseFormDataSchema.parse(base)).toEqual(base);
		expect(cloudBaseFormDataSchema.parse(withElevation)).toEqual(withElevation);
	});

	itRejectsMissingFields(cloudBaseFormDataSchema, base);

	it.each([undefined, '', null])('treats an elevation of %j as none', (elevation) => {
		const result = cloudBaseFormDataSchema.safeParse({ ...base, elevation });

		expect(result.success).toBe(true);
		expect(result.success && result.data.elevation).toBeUndefined();
	});

	it.each([
		[
			{ temperature: -60, dewPoint: -60 },
			{ temperature: -60.01, dewPoint: -60 },
			'temperature',
		],
		[{ temperature: 60, dewPoint: 0 }, { temperature: 60.01, dewPoint: 0 }, 'temperature'],
		[{ temperature: 0, dewPoint: -60 }, { temperature: 0, dewPoint: -60.01 }, 'dewPoint'],
		[{ temperature: 60, dewPoint: 60 }, { temperature: 60, dewPoint: 60.01 }, 'dewPoint'],
	])('accepts %j and rejects %j', (limit, beyond, field) => {
		expect(cloudBaseFormDataSchema.safeParse(limit).success).toBe(true);

		const result = cloudBaseFormDataSchema.safeParse(beyond);

		expect(issueFields(result)).toEqual([field]);
	});

	it.each([
		[-1500, -1500.1, 'Elevation cannot be lower than -1,500 ft'],
		[30000, 30000.1, 'Elevation cannot be greater than 30,000 ft'],
	])('accepts an elevation of %d and rejects %d', (limit, beyond, message) => {
		expect(cloudBaseFormDataSchema.safeParse({ ...base, elevation: limit }).success).toBe(true);

		const result = cloudBaseFormDataSchema.safeParse({ ...base, elevation: beyond });

		expect(issueFields(result)).toEqual(['elevation']);
		expect(issueMessages(result)).toEqual([message]);
	});

	it('rejects a dew point above the temperature and accepts an equal one', () => {
		const result = cloudBaseFormDataSchema.safeParse({ temperature: 10, dewPoint: 10.01 });

		expect(issueFields(result)).toEqual(['dewPoint']);
		expect(issueMessages(result)).toEqual(['Dew point cannot be higher than the temperature']);
		expect(cloudBaseFormDataSchema.safeParse({ temperature: 10, dewPoint: 10 }).success).toBe(
			true
		);
	});

	it('accepts a dew point a float tolerance above the temperature', () => {
		const input = { temperature: 15, dewPoint: 15 + 1e-10 };

		expect(cloudBaseFormDataSchema.safeParse(input).success).toBe(true);
	});

	// 120 °C spread: 49,090.91 ft AGL; + 10,909 ft = 59,999.91 ft, + 10,910 ft = 60,000.91 ft MSL.
	it('rejects a cloud base above 60,000 ft MSL on the elevation', () => {
		const extreme = { temperature: 60, dewPoint: -60 };

		expect(cloudBaseFormDataSchema.safeParse({ ...extreme, elevation: 10909 }).success).toBe(
			true
		);
		expect(cloudBaseFormDataSchema.safeParse(extreme).success).toBe(true);

		const result = cloudBaseFormDataSchema.safeParse({ ...extreme, elevation: 10910 });

		expect(issueFields(result)).toEqual(['elevation']);
		expect(issueMessages(result)).toEqual([mslMessage]);
	});

	it.each([
		[{ temperature: -61, dewPoint: 0 }, ['temperature']],
		[{ temperature: 60, dewPoint: 61 }, ['dewPoint']],
		[{ temperature: 60, dewPoint: -61, elevation: 20000 }, ['dewPoint']],
		[{ temperature: 60, dewPoint: -60, elevation: 30001 }, ['elevation']],
	])('adds no cross-field issue when a field already failed: %j', (input, fields) => {
		const result = cloudBaseFormDataSchema.safeParse(input);

		expect(issueFields(result)).toEqual(fields);
		expect(issueMessages(result)).not.toContain(mslMessage);
		expect(issueMessages(result)).not.toContain(
			'Dew point cannot be higher than the temperature'
		);
	});

	// Zod 3.22 z.preprocess skips its inner schema once any earlier field has an issue.
	it.fails('BUG: reports an invalid elevation together with an invalid temperature', () => {
		const result = cloudBaseFormDataSchema.safeParse({
			temperature: 61,
			dewPoint: 0,
			elevation: 30001,
		});

		expect(issueFields(result)).toEqual(['temperature', 'elevation']);
	});

	it('coerces numeric strings', () => {
		expect(
			cloudBaseFormDataSchema.parse({
				temperature: '15.5',
				dewPoint: '-3',
				elevation: '1200',
			})
		).toEqual({ temperature: 15.5, dewPoint: -3, elevation: 1200 });
	});

	describe('in °F and m', () => {
		const units = { ...BASE_UNITS, temperature: 'f', altitude: 'm' } as const;
		const schema = createCloudBaseFormDataSchema(units);

		// −60 °C = −76 °F, 60 °C = 140 °F, −1500 ft = −457.2 m, 30000 ft = 9144 m.
		it.each([
			[
				{ temperature: 140, dewPoint: 32 },
				{ temperature: 140.1, dewPoint: 32 },
				'temperature',
				'Temperature cannot be greater than 140.00 °F',
			],
			[
				{ temperature: -76, dewPoint: -76 },
				{ temperature: -76, dewPoint: -76.1 },
				'dewPoint',
				'Dew point cannot be lower than -76.00 °F',
			],
			[
				{ temperature: 59, dewPoint: 41, elevation: 9144 },
				{ temperature: 59, dewPoint: 41, elevation: 9145 },
				'elevation',
				'Elevation cannot be greater than 9,144 m',
			],
			[
				{ temperature: 59, dewPoint: 41, elevation: -457 },
				{ temperature: 59, dewPoint: 41, elevation: -458 },
				'elevation',
				'Elevation cannot be lower than -457 m',
			],
		])('accepts %j and rejects %j', (limit, beyond, field, message) => {
			expect(schema.safeParse(limit).success).toBe(true);

			const result = schema.safeParse(beyond);

			expect(issueFields(result)).toEqual([field]);
			expect(issueMessages(result)).toEqual([message]);
		});

		// 3,325 m = 10,908.79 ft (59,999.70 ft MSL); 3,326 m = 10,912.07 ft (60,002.98 ft MSL).
		it('shows the MSL limit in m', () => {
			const extreme = { temperature: 140, dewPoint: -76 };

			expect(schema.safeParse({ ...extreme, elevation: 3325 }).success).toBe(true);

			const result = schema.safeParse({ ...extreme, elevation: 3326 });

			expect(issueFields(result)).toEqual(['elevation']);
			expect(issueMessages(result)).toEqual([
				'The resulting cloud base would exceed 18,288 m MSL',
			]);
		});

		it('rejects a dew point above the temperature', () => {
			const result = schema.safeParse({ temperature: 50, dewPoint: 50.1 });

			expect(issueFields(result)).toEqual(['dewPoint']);
			expect(schema.safeParse({ temperature: 50, dewPoint: 50 }).success).toBe(true);
		});

		it('accepts the form values of the limits set from base units', () => {
			const formData = formDataFromBaseUnits(
				{ temperature: 60, dewPoint: -60, elevation: 10909 },
				{ temperature: 'temperature', dewPoint: 'temperature', elevation: 'altitude' },
				units
			);

			expect(schema.safeParse(formData).success).toBe(true);
		});
	});
});

describe('glideDistanceFormDataSchema', () => {
	const schema = glideDistanceFormDataSchema;
	const base = { altitude: 4000, terrainElevation: 1000, glideRatio: 9 };
	const withWind = { ...base, glideTrueAirspeed: 60, windSpeed: 25, windType: 'headwind' };
	const TAS_REQUIRED = 'Glide true airspeed is required when a wind is entered';
	const TYPE_REQUIRED = 'Choose headwind or tailwind';
	const HEADWIND_MESSAGE = 'The headwind must be lower than the glide true airspeed';
	const ABOVE_TERRAIN = 'Altitude must be above the terrain elevation';

	it('accepts valid input with and without a TAS and wind', () => {
		expect(schema.parse(base)).toEqual({ ...base, windType: null });
		expect(schema.parse({ ...base, glideTrueAirspeed: 60 })).toEqual({
			...base,
			glideTrueAirspeed: 60,
			windType: null,
		});
		expect(schema.parse(withWind)).toEqual(withWind);
		expect(schema.parse({ ...withWind, windType: 'tailwind' })).toEqual({
			...withWind,
			windType: 'tailwind',
		});
	});

	itRejectsMissingFields(schema, base);

	it.each([undefined, '', null])('treats a TAS and wind of %j as none', (value) => {
		const result = schema.safeParse({
			...base,
			glideTrueAirspeed: value,
			windSpeed: value,
			windType: 'headwind',
		});

		expect(result.success).toBe(true);
		expect(result.success && result.data.glideTrueAirspeed).toBeUndefined();
		expect(result.success && result.data.windSpeed).toBeUndefined();
		expect(result.success && result.data.windType).toBeNull();
	});

	it('treats a wind of 0 as no wind: no TAS or wind type needed', () => {
		for (const windType of [undefined, null, 'tailwind']) {
			const result = schema.safeParse({ ...base, windSpeed: 0, windType });

			expect(result.success).toBe(true);
			expect(result.success && result.data.windSpeed).toBe(0);
			expect(result.success && result.data.windType).toBeNull();
		}
	});

	it('requires a TAS with a wind above 0', () => {
		const result = schema.safeParse({ ...withWind, glideTrueAirspeed: '' });

		expect(issueFields(result)).toEqual(['glideTrueAirspeed']);
		expect(issueMessages(result)).toEqual([TAS_REQUIRED]);
	});

	it.each([undefined, null])('requires a wind type of %j with a wind above 0', (windType) => {
		const result = schema.safeParse({ ...withWind, windType });

		expect(issueFields(result)).toEqual(['windType']);
		expect(issueMessages(result)).toEqual([TYPE_REQUIRED]);
	});

	it('reports both a missing TAS and a missing wind type', () => {
		const result = schema.safeParse({ ...base, windSpeed: 25 });

		expect(issueFields(result)).toEqual(['windType', 'glideTrueAirspeed']);
	});

	it.each(['crosswind', 'Headwind'])('rejects a wind type of %j', (windType) => {
		const result = schema.safeParse({ ...withWind, windType });

		expect(issueFields(result)).toEqual(['windType']);
		expect(issueMessages(result)).toEqual([TYPE_REQUIRED]);
	});

	it('accepts a headwind of 59.99 kt at 60 kt and rejects 60 kt and more', () => {
		expect(schema.safeParse({ ...withWind, windSpeed: 59.99 }).success).toBe(true);

		for (const windSpeed of [60, 70]) {
			const result = schema.safeParse({ ...withWind, windSpeed });

			expect(issueFields(result)).toEqual(['windSpeed']);
			expect(issueMessages(result)).toEqual([HEADWIND_MESSAGE]);
		}
	});

	it('accepts a 200 kt tailwind at a TAS of 20 kt', () => {
		const input = { ...withWind, glideTrueAirspeed: 20, windSpeed: 200, windType: 'tailwind' };

		expect(schema.safeParse(input).success).toBe(true);
	});

	it.each([4000, 3999])('rejects an altitude of %d ft above 4,000 ft terrain', (altitude) => {
		const result = schema.safeParse({ ...base, altitude, terrainElevation: 4000 });

		expect(issueFields(result)).toEqual(['altitude']);
		expect(issueMessages(result)).toEqual([ABOVE_TERRAIN]);
	});

	it.each([
		['altitude', 60000, 60000.1, 'Altitude cannot be greater than 60,000 ft'],
		['altitude', -1000, -1500.1, 'Altitude cannot be lower than -1,500 ft'],
		['terrainElevation', -1500, -1500.1, 'Terrain elevation cannot be lower than -1,500 ft'],
		['terrainElevation', 30000, 30000.1, 'Terrain elevation cannot be greater than 30,000 ft'],
		['glideRatio', 70, 70.01, 'Glide ratio cannot be greater than 70'],
		['glideRatio', 0.01, 0, 'Glide ratio must be greater than 0'],
		['glideTrueAirspeed', 20, 19.99, 'Glide true airspeed cannot be lower than 20.00 kt'],
		['glideTrueAirspeed', 400, 400.01, 'Glide true airspeed cannot be greater than 400.00 kt'],
		['windSpeed', 0, -0.01, 'Wind speed cannot be lower than 0.00 kt'],
		['windSpeed', 200, 200.01, 'Wind speed cannot be greater than 200.00 kt'],
	])('accepts %s of %d and rejects %d', (field, limit, beyond, message) => {
		const input = {
			...withWind,
			terrainElevation: -1500,
			altitude: 40000,
			glideTrueAirspeed: 400,
			windType: 'tailwind',
		};

		expect(schema.safeParse({ ...input, [field]: limit }).success).toBe(true);

		const result = schema.safeParse({ ...input, [field]: beyond });

		expect(issueFields(result)).toEqual([field]);
		expect(issueMessages(result)).toEqual([message]);
	});

	it('rejects a negative glide ratio', () => {
		expect(issueMessages(schema.safeParse({ ...base, glideRatio: -1 }))).toEqual([
			'Glide ratio must be greater than 0',
		]);
	});

	it.each([
		[{ altitude: -1501, terrainElevation: 1000 }, ['altitude']],
		[{ altitude: 4000, terrainElevation: 30001 }, ['terrainElevation']],
		[{ glideTrueAirspeed: 19, windSpeed: 25 }, ['glideTrueAirspeed']],
		[{ glideTrueAirspeed: 401, windSpeed: 25 }, ['glideTrueAirspeed']],
		[{ glideTrueAirspeed: '', windSpeed: 201 }, ['windSpeed']],
	])('adds no cross-field issue when a field already failed: %j', (input, fields) => {
		const result = schema.safeParse({ ...withWind, ...input });

		expect(issueFields(result)).toEqual(fields);
		expect(issueMessages(result)).not.toContain(ABOVE_TERRAIN);
		expect(issueMessages(result)).not.toContain(TAS_REQUIRED);
		expect(issueMessages(result)).not.toContain(HEADWIND_MESSAGE);
	});

	// Zod 3.22 z.preprocess skips its inner schema once any earlier field has an issue.
	it.fails('BUG: reports an invalid TAS together with an invalid altitude', () => {
		const result = schema.safeParse({ ...base, altitude: 60001, glideTrueAirspeed: 401 });

		expect(issueFields(result)).toEqual(['altitude', 'glideTrueAirspeed']);
	});

	it('coerces numeric strings', () => {
		expect(
			schema.parse({
				altitude: '4500.5',
				terrainElevation: '-200',
				glideRatio: '8.5',
				glideTrueAirspeed: '65',
				windSpeed: '10',
				windType: 'tailwind',
			})
		).toEqual({
			altitude: 4500.5,
			terrainElevation: -200,
			glideRatio: 8.5,
			glideTrueAirspeed: 65,
			windSpeed: 10,
			windType: 'tailwind',
		});
	});

	describe('in m and km/h', () => {
		const units = { ...BASE_UNITS, altitude: 'm', speed: 'kmh' } as const;
		const userSchema = createGlideDistanceFormDataSchema(units);
		// 1,219.2 m / 304.8 m = 4,000 / 1,000 ft; 111.12 km/h = 60 kt; 46.3 km/h = 25 kt.
		const userBase = {
			altitude: 1219.2,
			terrainElevation: 304.8,
			glideRatio: 24,
			glideTrueAirspeed: 111.12,
			windSpeed: 46.3,
			windType: 'headwind',
		};

		it('accepts valid input', () => {
			expect(userSchema.safeParse(userBase).success).toBe(true);
		});

		// 60,000 ft = 18,288 m, −1,500 ft = −457.2 m, 30,000 ft = 9,144 m, 20 kt = 37.04 km/h,
		// 400 kt = 740.8 km/h, 200 kt = 370.4 km/h. Shown limits are rounded inwards.
		it.each([
			['altitude', 18288, 18289, 'Altitude cannot be greater than 18,288 m'],
			['terrainElevation', -457, -458, 'Terrain elevation cannot be lower than -457 m'],
			['terrainElevation', 9144, 9145, 'Terrain elevation cannot be greater than 9,144 m'],
			[
				'glideTrueAirspeed',
				37.04,
				37.03,
				'Glide true airspeed cannot be lower than 37.04 km/h',
			],
			[
				'glideTrueAirspeed',
				740.8,
				740.81,
				'Glide true airspeed cannot be greater than 740.80 km/h',
			],
			['windSpeed', 370.4, 370.41, 'Wind speed cannot be greater than 370.40 km/h'],
		])('accepts %s of %d and rejects %d', (field, limit, beyond, message) => {
			const input = { ...userBase, altitude: 12000, windType: 'tailwind' };

			expect(userSchema.safeParse({ ...input, [field]: limit }).success).toBe(true);

			const result = userSchema.safeParse({ ...input, [field]: beyond });

			expect(issueFields(result)).toEqual([field]);
			expect(issueMessages(result)).toEqual([message]);
		});

		it('rejects a headwind equal to the TAS', () => {
			const result = userSchema.safeParse({ ...userBase, windSpeed: 111.12 });

			expect(issueFields(result)).toEqual(['windSpeed']);
			expect(issueMessages(result)).toEqual([HEADWIND_MESSAGE]);
		});

		it('rejects an altitude equal to the terrain elevation', () => {
			const result = userSchema.safeParse({ ...userBase, altitude: 304.8 });

			expect(issueMessages(result)).toEqual([ABOVE_TERRAIN]);
		});

		it('accepts the form values of the limits set from base units', () => {
			const formData = formDataFromBaseUnits(
				{
					altitude: 60000,
					terrainElevation: 30000,
					glideRatio: 70,
					glideTrueAirspeed: 20,
					windSpeed: 200,
					windType: 'tailwind',
				},
				{
					altitude: 'altitude',
					terrainElevation: 'altitude',
					glideTrueAirspeed: 'speed',
					windSpeed: 'speed',
				},
				units
			);

			expect(userSchema.safeParse(formData).success).toBe(true);
		});
	});

	// 20 kt = 23.0156 mph, 400 kt = 460.3115 mph, 200 kt = 230.1558 mph (rounded inwards).
	it.each([
		['glideTrueAirspeed', 23.02, 23.01, 'Glide true airspeed cannot be lower than 23.02 mph'],
		[
			'glideTrueAirspeed',
			460.31,
			460.32,
			'Glide true airspeed cannot be greater than 460.31 mph',
		],
		['windSpeed', 230.15, 230.16, 'Wind speed cannot be greater than 230.15 mph'],
	])('shows the %s limit in mph: accepts %d and rejects %d', (field, limit, beyond, message) => {
		const mphSchema = createGlideDistanceFormDataSchema({ ...BASE_UNITS, speed: 'mph' });
		const input = { ...withWind, glideTrueAirspeed: 460, windType: 'tailwind' };

		expect(mphSchema.safeParse({ ...input, [field]: limit }).success).toBe(true);

		const result = mphSchema.safeParse({ ...input, [field]: beyond });

		expect(issueFields(result)).toEqual([field]);
		expect(issueMessages(result)).toEqual([message]);
	});
});

describe('turnPerformanceFormDataSchema', () => {
	const schema = turnPerformanceFormDataSchema;
	const base = { trueAirspeed: 120, bankAngle: 30 };

	it('accepts valid input with and without a stall speed', () => {
		expect(schema.parse(base)).toEqual(base);
		expect(schema.parse({ ...base, stallSpeed: 50 })).toEqual({ ...base, stallSpeed: 50 });
	});

	itRejectsMissingFields(schema, base);

	it.each([undefined, '', null])('treats a stall speed of %j as none', (stallSpeed) => {
		const result = schema.safeParse({ ...base, stallSpeed });

		expect(result.success).toBe(true);
		expect(result.success && result.data.stallSpeed).toBeUndefined();
	});

	it.each([
		['trueAirspeed', 20, 19.99, 'True airspeed cannot be lower than 20.00 kt'],
		['trueAirspeed', 400, 400.01, 'True airspeed cannot be greater than 400.00 kt'],
		['bankAngle', 0.01, 0, 'Bank angle must be greater than 0°'],
		['bankAngle', 75, 75.01, 'Bank angle cannot be greater than 75°'],
		['stallSpeed', 0.01, 0, 'Stall speed must be greater than 0.00 kt'],
		['stallSpeed', 200, 200.01, 'Stall speed cannot be greater than 200.00 kt'],
	])('accepts %s of %d and rejects %d', (field, limit, beyond, message) => {
		const input = { ...base, stallSpeed: 50 };

		expect(schema.safeParse({ ...input, [field]: limit }).success).toBe(true);

		const result = schema.safeParse({ ...input, [field]: beyond });

		expect(issueFields(result)).toEqual([field]);
		expect(issueMessages(result)).toEqual([message]);
	});

	it.each(['trueAirspeed', 'bankAngle', 'stallSpeed'])('rejects a negative %s', (field) => {
		const result = schema.safeParse({ ...base, stallSpeed: 50, [field]: -1 });

		expect(issueFields(result)).toEqual([field]);
	});

	it('accepts a stall speed above the TAS (no comparison)', () => {
		expect(schema.safeParse({ trueAirspeed: 40, bankAngle: 30, stallSpeed: 60 }).success).toBe(
			true
		);
	});

	// Zod 3.22 z.preprocess skips its inner schema once any earlier field has an issue.
	it.fails('BUG: reports an invalid stall speed together with an invalid bank angle', () => {
		const result = schema.safeParse({ ...base, bankAngle: 80, stallSpeed: 201 });

		expect(issueFields(result)).toEqual(['bankAngle', 'stallSpeed']);
	});

	it('coerces numeric strings', () => {
		expect(
			schema.parse({ trueAirspeed: '120.5', bankAngle: '30', stallSpeed: '48.5' })
		).toEqual({ trueAirspeed: 120.5, bankAngle: 30, stallSpeed: 48.5 });
	});

	// 20 kt = 37.04 km/h, 400 kt = 740.8 km/h, 200 kt = 370.4 km/h.
	it.each([
		['trueAirspeed', 37.04, 37.03, 'True airspeed cannot be lower than 37.04 km/h'],
		['trueAirspeed', 740.8, 740.81, 'True airspeed cannot be greater than 740.80 km/h'],
		['stallSpeed', 370.4, 370.41, 'Stall speed cannot be greater than 370.40 km/h'],
	])('shows the %s limit in km/h: accepts %d and rejects %d', (field, limit, beyond, message) => {
		const kmhSchema = createTurnPerformanceFormDataSchema({ ...BASE_UNITS, speed: 'kmh' });
		const input = { trueAirspeed: 222.24, bankAngle: 30, stallSpeed: 92.6 };

		expect(kmhSchema.safeParse({ ...input, [field]: limit }).success).toBe(true);

		const result = kmhSchema.safeParse({ ...input, [field]: beyond });

		expect(issueFields(result)).toEqual([field]);
		expect(issueMessages(result)).toEqual([message]);
	});

	// 20 kt = 23.0156 mph, 400 kt = 460.3115 mph, 200 kt = 230.1558 mph (rounded inwards).
	it.each([
		['trueAirspeed', 23.02, 23.01, 'True airspeed cannot be lower than 23.02 mph'],
		['trueAirspeed', 460.31, 460.32, 'True airspeed cannot be greater than 460.31 mph'],
		['stallSpeed', 230.15, 230.16, 'Stall speed cannot be greater than 230.15 mph'],
	])('shows the %s limit in mph: accepts %d and rejects %d', (field, limit, beyond, message) => {
		const mphSchema = createTurnPerformanceFormDataSchema({ ...BASE_UNITS, speed: 'mph' });
		const input = { trueAirspeed: 138, bankAngle: 30, stallSpeed: 57.5 };

		expect(mphSchema.safeParse({ ...input, [field]: limit }).success).toBe(true);

		const result = mphSchema.safeParse({ ...input, [field]: beyond });

		expect(issueFields(result)).toEqual([field]);
		expect(issueMessages(result)).toEqual([message]);
	});

	it('accepts the form values of the limits set from base units', () => {
		const units = { ...BASE_UNITS, speed: 'kmh' } as const;
		const formData = formDataFromBaseUnits(
			{ trueAirspeed: 400, bankAngle: 75, stallSpeed: 200 },
			{ trueAirspeed: 'speed', stallSpeed: 'speed' },
			units
		);

		expect(createTurnPerformanceFormDataSchema(units).safeParse(formData).success).toBe(true);
	});
});

describe('descentPlanningFormDataSchema', () => {
	const schema = descentPlanningFormDataSchema;
	const schemaIn = (units: Partial<typeof BASE_UNITS>) =>
		createDescentPlanningFormDataSchema({ ...BASE_UNITS, ...units });

	// FAA IPH p. 3-4: 7,000 → 1,000 ft at 120 kt.
	const common = {
		descentInput: 'verticalSpeed',
		currentAltitude: 7000,
		targetAltitude: 1000,
		groundspeed: 120,
	} as const;

	const modes = {
		'top of descent by vertical speed': {
			base: { ...common, solveFor: 'topOfDescent', verticalSpeed: 600 },
			given: 'verticalSpeed',
			hidden: ['descentAngle', 'distance'],
			name: 'Vertical speed',
		},
		'top of descent by angle': {
			base: { ...common, solveFor: 'topOfDescent', descentInput: 'angle', descentAngle: 3 },
			given: 'descentAngle',
			hidden: ['verticalSpeed', 'distance'],
			name: 'Descent angle',
		},
		'required vertical speed': {
			base: { ...common, solveFor: 'verticalSpeed', distance: 20 },
			given: 'distance',
			hidden: ['verticalSpeed', 'descentAngle'],
			name: 'Distance',
		},
	} as const;

	describe.each(Object.keys(modes) as (keyof typeof modes)[])('%s', (mode) => {
		const { base, given, hidden, name } = modes[mode];

		it('accepts valid input and outputs the hidden fields as null', () => {
			expect(schema.parse(base)).toEqual({
				verticalSpeed: null,
				descentAngle: null,
				distance: null,
				...base,
			});
		});

		it.each(hidden)('ignores any hidden %s', (field) => {
			for (const value of [undefined, '', null, -1, 1e9, 'abc']) {
				const result = schema.safeParse({ ...base, [field]: value });

				expect(result.success).toBe(true);
				expect(result.success && result.data[field]).toBeNull();
			}
		});

		it('requires the given field', () => {
			for (const value of [undefined, '', null]) {
				const result = schema.safeParse({ ...base, [given]: value });

				expect(issueFields(result)).toEqual([given]);
				expect(issueMessages(result)).toEqual([`${name} is required`]);
			}
		});

		it('rejects a given value of 0 or less', () => {
			for (const value of [0, -1]) {
				expect(issueFields(schema.safeParse({ ...base, [given]: value }))).toEqual([given]);
			}
		});

		itRejectsMissingFields(schema, base);
	});

	const byVerticalSpeed = modes['top of descent by vertical speed'].base;
	const byAngle = modes['top of descent by angle'].base;
	const requiredVerticalSpeed = modes['required vertical speed'].base;

	it('shows the minimum messages', () => {
		expect(issueMessages(schema.safeParse({ ...byVerticalSpeed, verticalSpeed: 0 }))).toEqual([
			'Vertical speed must be greater than 0 ft/min',
		]);
		expect(issueMessages(schema.safeParse({ ...byAngle, descentAngle: 0 }))).toEqual([
			'Descent angle must be greater than 0°',
		]);
		expect(issueMessages(schema.safeParse({ ...requiredVerticalSpeed, distance: 0 }))).toEqual([
			'Distance must be greater than 0.00 NM',
		]);
		expect(
			issueMessages(
				schemaIn({ verticalSpeed: 'ms' }).safeParse({
					...byVerticalSpeed,
					verticalSpeed: 0,
				})
			)
		).toEqual(['Vertical speed must be greater than 0.00 m/s']);
	});

	// −1,500 ft = −457.2 m; 60,000 ft = 18,288 m (× 0.3048).
	it.each([
		['ft', -1500, -1500.01, 60000, 60000.01, '-1,500 ft', '60,000 ft'],
		['m', -457.2, -457.21, 18288, 18288.01, '-457 m', '18,288 m'],
	] as const)(
		'accepts altitudes at the limits and rejects beyond them in %s',
		(altitude, min, belowMin, max, aboveMax, shownMin, shownMax) => {
			const s = schemaIn({ altitude });
			// 61,500 ft at 1,000 kt and 2,050 ft/min is 500 NM.
			const input = { ...byVerticalSpeed, groundspeed: 1000, verticalSpeed: 2050 };

			expect(
				s.safeParse({ ...input, currentAltitude: max, targetAltitude: min }).success
			).toBe(true);
			expect(
				issueMessages(
					s.safeParse({ ...input, currentAltitude: aboveMax, targetAltitude: 0 })
				)
			).toEqual([`Current altitude cannot be greater than ${shownMax}`]);
			expect(
				issueMessages(
					s.safeParse({ ...input, currentAltitude: 0, targetAltitude: belowMin })
				)
			).toEqual([`Target altitude cannot be lower than ${shownMin}`]);
		}
	);

	// 20 kt = 37.04 km/h; 1,000 kt = 1,852 km/h.
	it.each([
		['kt', 19.99, 20, 1000, 1000.01, '20.00 kt', '1,000.00 kt'],
		['kmh', 37.03, 37.04, 1852, 1852.01, '37.04 km/h', '1,852.00 km/h'],
	] as const)(
		'accepts groundspeeds at the limits and rejects beyond them in %s',
		(speed, belowMin, min, max, aboveMax, shownMin, shownMax) => {
			const s = schemaIn({ speed });
			const input = { ...requiredVerticalSpeed, distance: 100 };

			expect(s.safeParse({ ...input, groundspeed: min }).success).toBe(true);
			expect(s.safeParse({ ...input, groundspeed: max }).success).toBe(true);
			expect(issueMessages(s.safeParse({ ...input, groundspeed: belowMin }))).toEqual([
				`Groundspeed cannot be lower than ${shownMin}`,
			]);
			expect(issueMessages(s.safeParse({ ...input, groundspeed: aboveMax }))).toEqual([
				`Groundspeed cannot be greater than ${shownMax}`,
			]);
		}
	);

	// 6,000 ft/min = 30.48 m/s (× 0.3048 / 60). At 1,000 kt it is 16.67 NM and 3.39°.
	it.each([
		['fpm', 6000, 6000.01, '6,000 ft/min'],
		['ms', 30.48, 30.49, '30.48 m/s'],
	] as const)(
		'accepts a vertical speed at the limit and rejects more in %s',
		(verticalSpeed, atLimit, over, shown) => {
			const s = schemaIn({ verticalSpeed });
			const input = { ...byVerticalSpeed, groundspeed: 1000 };

			expect(s.safeParse({ ...input, verticalSpeed: atLimit }).success).toBe(true);
			expect(issueMessages(s.safeParse({ ...input, verticalSpeed: over }))).toEqual([
				`Vertical speed cannot be greater than ${shown}`,
			]);
		}
	);

	it('accepts a descent angle of 10° and rejects more', () => {
		expect(schema.safeParse({ ...byAngle, descentAngle: 10 }).success).toBe(true);
		expect(issueMessages(schema.safeParse({ ...byAngle, descentAngle: 10.01 }))).toEqual([
			'Descent angle cannot be greater than 10°',
		]);
	});

	// 500 NM = 926 km (× 1.852).
	it.each([
		['nm', 500, 500.01, '500.00 NM'],
		['km', 926, 926.01, '926.00 km'],
	] as const)(
		'accepts a distance at the limit and rejects more in %s',
		(distance, atLimit, over, shown) => {
			const s = schemaIn({ distance });

			expect(s.safeParse({ ...requiredVerticalSpeed, distance: atLimit }).success).toBe(true);
			expect(
				issueMessages(s.safeParse({ ...requiredVerticalSpeed, distance: over }))
			).toEqual([`Distance cannot be greater than ${shown}`]);
		}
	);

	it('rejects a target altitude at or above the current altitude', () => {
		for (const targetAltitude of [7000, 8000]) {
			const result = schema.safeParse({ ...byVerticalSpeed, targetAltitude });

			expect(issueFields(result)).toEqual(['targetAltitude']);
			expect(issueMessages(result)).toEqual([
				'Target altitude must be below the current altitude',
			]);
		}
	});

	describe('the computed values', () => {
		// 61,500 ft × 1,000 kt / (60 × 2,050 ft/min) = 500 NM.
		it.each([
			['nm', '500.00 NM'],
			['km', '926.00 km'],
		] as const)('accept a distance at its limit and reject more in %s', (distance, shown) => {
			const input = {
				...byVerticalSpeed,
				currentAltitude: 60000,
				targetAltitude: -1500,
				groundspeed: 1000,
			};

			expect(
				schemaIn({ distance }).safeParse({ ...input, verticalSpeed: 2050 }).success
			).toBe(true);

			const result = schemaIn({ distance }).safeParse({ ...input, verticalSpeed: 2049.99 });

			expect(issueFields(result)).toEqual(['solveFor']);
			expect(issueMessages(result)).toEqual([`The resulting distance would exceed ${shown}`]);
		});

		// At 1,000 kt, 6,000 ft/min is a 3.390718° path.
		it.each([
			['fpm', '6,000 ft/min'],
			['ms', '30.48 m/s'],
		] as const)(
			'accept a vertical speed at its limit and reject more in %s',
			(verticalSpeed, shown) => {
				const s = schemaIn({ verticalSpeed });
				const message = [`The resulting vertical speed would exceed ${shown}`];
				const angle = { ...byAngle, groundspeed: 1000 };

				expect(s.safeParse({ ...angle, descentAngle: 3.39 }).success).toBe(true);
				expect(issueMessages(s.safeParse({ ...angle, descentAngle: 3.391 }))).toEqual(
					message
				);

				// 6,000 ft × 1,000 kt / (60 × 16.67 NM) = 5,998.80 ft/min.
				const required = { ...requiredVerticalSpeed, groundspeed: 1000 };

				expect(s.safeParse({ ...required, distance: 16.67 }).success).toBe(true);

				const result = s.safeParse({ ...required, distance: 16.66 });

				expect(issueFields(result)).toEqual(['solveFor']);
				expect(issueMessages(result)).toEqual(message);
			}
		);

		// At 120 kt, a 10° path from 7,000 to 1,000 ft is 2,142.7662 ft/min.
		it('accept a descent angle at its limit and reject more', () => {
			expect(schema.safeParse({ ...byVerticalSpeed, verticalSpeed: 2142.76 }).success).toBe(
				true
			);

			const result = schema.safeParse({ ...byVerticalSpeed, verticalSpeed: 2142.77 });

			expect(issueFields(result)).toEqual(['solveFor']);
			expect(issueMessages(result)).toEqual(['The resulting descent angle would exceed 10°']);
		});

		it('are not checked when a field already failed', () => {
			expect(
				issueFields(
					schema.safeParse({ ...byVerticalSpeed, groundspeed: 1000.01, verticalSpeed: 1 })
				)
			).toEqual(['groundspeed']);
			expect(
				issueFields(
					schema.safeParse({
						...byVerticalSpeed,
						targetAltitude: 7000,
						verticalSpeed: 1,
					})
				)
			).toEqual(['targetAltitude']);
			expect(
				issueFields(
					schema.safeParse({ ...requiredVerticalSpeed, groundspeed: 1000, distance: 0 })
				)
			).toEqual(['distance']);
		});
	});

	it('accepts imported values in every altitude, speed, vertical speed and distance unit', () => {
		const unitFields = {
			currentAltitude: 'altitude',
			targetAltitude: 'altitude',
			groundspeed: 'speed',
			verticalSpeed: 'verticalSpeed',
			distance: 'distance',
		} as const;
		// 500 NM at the altitude limits.
		const stored = {
			...byVerticalSpeed,
			currentAltitude: 60000,
			targetAltitude: -1500,
			groundspeed: 1000,
			verticalSpeed: 2050,
			descentAngle: null,
			distance: null,
		};

		for (const altitude of ['ft', 'm'] as const) {
			for (const speed of ['kt', 'kmh', 'mph', 'ms'] as const) {
				for (const verticalSpeed of ['fpm', 'ms'] as const) {
					for (const distance of ['nm', 'km', 'sm'] as const) {
						const units = { ...BASE_UNITS, altitude, speed, verticalSpeed, distance };

						expect(
							schemaIn(units).safeParse(
								formDataFromBaseUnits(stored, unitFields, units)
							).success
						).toBe(true);
					}
				}
			}
		}
	});

	it('rejects an unknown solveFor or descentInput with one issue', () => {
		let result = schema.safeParse({ ...byVerticalSpeed, solveFor: 'climb' });

		expect(issueFields(result)).toEqual(['solveFor']);
		expect(issueMessages(result)).toEqual([
			'Solve for must be top of descent or required vertical speed',
		]);

		result = schema.safeParse({ ...byVerticalSpeed, descentInput: 'gradient' });

		expect(issueFields(result)).toEqual(['descentInput']);
		expect(issueMessages(result)).toEqual([
			'Descent by must be vertical speed or descent angle',
		]);
	});

	it('coerces numeric strings', () => {
		expect(
			schema.parse({
				...requiredVerticalSpeed,
				currentAltitude: '7000',
				targetAltitude: '1000',
				groundspeed: '120.5',
				verticalSpeed: '',
				distance: '20',
			})
		).toEqual({
			...requiredVerticalSpeed,
			groundspeed: 120.5,
			verticalSpeed: null,
			descentAngle: null,
		});
	});
});

describe('weightAndBalanceFormDataSchema', () => {
	const schema = weightAndBalanceFormDataSchema;
	const schemaIn = (units: Partial<typeof BASE_UNITS>) =>
		createWeightAndBalanceFormDataSchema({ ...BASE_UNITS, ...units });

	const issuePaths = (result: z.SafeParseReturnType<unknown, unknown>) =>
		result.success ? [] : result.error.issues.map((issue) => issue.path.join('.'));

	const weightRow = { name: 'Pilot', type: 'weight', weight: 80, fuel: null, arm: 2150 };
	const fuelRow = { name: 'Fuel', type: 'fuel', weight: null, fuel: 100, arm: 1900 };
	const base = { stations: [weightRow, fuelRow], fuelType: 'avgas', maxTakeoffWeight: 1200 };
	const withRow = (index: number, row: Record<string, unknown>) => ({
		...base,
		stations: base.stations.map((station, i) =>
			i === index ? { ...station, ...row } : station
		),
	});

	it('accepts valid input', () => {
		expect(schema.parse(base)).toEqual(base);
	});

	itRejectsMissingFields(schema, { stations: base.stations, fuelType: 'avgas' });

	it.each([undefined, '', null])('treats a maximum takeoff weight of %j as none', (value) => {
		const result = schema.safeParse({ ...base, maxTakeoffWeight: value });

		expect(result.success).toBe(true);
		expect(result.success && result.data.maxTakeoffWeight).toBeUndefined();
	});

	it('keeps row ids and stores the hidden field of each row as null', () => {
		const result = schema.parse({
			...base,
			stations: [
				{ ...weightRow, rowId: 'row-1', fuel: 'anything' },
				{ ...fuelRow, rowId: 'row-2', weight: 999 },
			],
		});

		expect(result.stations).toEqual([
			{ ...weightRow, rowId: 'row-1', fuel: null },
			{ ...fuelRow, rowId: 'row-2', weight: null },
		]);
	});

	it('adds no row id when there is none', () => {
		expect(schema.parse(base).stations[0]).not.toHaveProperty('rowId');
	});

	it.each([
		[0, 'weight', 'Weight is required'],
		[1, 'fuel', 'Fuel is required'],
		[0, 'arm', 'Arm is required'],
	])(
		'rejects an empty shown field (row %d %s) instead of reading it as 0',
		(index, field, message) => {
			for (const value of ['', null, undefined]) {
				const result = schema.safeParse(withRow(index, { [field]: value }));

				expect(issuePaths(result)).toEqual([`stations.${index}.${field}`]);
				expect(issueMessages(result)).toEqual([message]);
			}
		}
	);

	it('trims the station name and checks its length', () => {
		expect(schema.parse(withRow(0, { name: '  Pilot  ' })).stations[0].name).toBe('Pilot');
		expect(issueMessages(schema.safeParse(withRow(0, { name: '   ' })))).toEqual([
			'Station name is required',
		]);
		expect(schema.safeParse(withRow(0, { name: 'a'.repeat(30) })).success).toBe(true);
		expect(issueMessages(schema.safeParse(withRow(0, { name: 'a'.repeat(31) })))).toEqual([
			'Station name cannot be longer than 30 characters',
		]);
	});

	it('rejects an unknown station type', () => {
		const result = schema.safeParse(withRow(0, { type: 'cargo' }));

		expect(issuePaths(result)).toEqual(['stations.0.type']);
		expect(issueMessages(result)).toEqual(['Station type must be weight or fuel']);
	});

	it('rejects an unknown fuel type', () => {
		const result = schema.safeParse({ ...base, fuelType: 'diesel' });

		expect(issueFields(result)).toEqual(['fuelType']);
		expect(issueMessages(result)).toEqual(['Fuel type must be AVGAS or Jet A']);
	});

	it('accepts 1 to 20 stations', () => {
		expect(schema.safeParse({ ...base, stations: [weightRow] }).success).toBe(true);
		expect(schema.safeParse({ ...base, stations: Array(20).fill(weightRow) }).success).toBe(
			true
		);
		expect(issueMessages(schema.safeParse({ ...base, stations: [] }))).toEqual([
			'Add at least one station',
		]);
		expect(
			issueMessages(schema.safeParse({ ...base, stations: Array(21).fill(weightRow) }))
		).toEqual(['You can add at most 20 stations']);
	});

	it.each([
		['weight', 0, 10000, -0.01, 'Weight cannot be lower than 0.00 kg'],
		['weight', 0, 10000, 10000.01, 'Weight cannot be greater than 10,000.00 kg'],
		['arm', -20000, 20000, -20001, 'Arm cannot be lower than -20,000 mm'],
		['arm', -20000, 20000, 20001, 'Arm cannot be greater than 20,000 mm'],
	])('accepts %s of %d to %d and rejects %d', (field, min, max, beyond, message) => {
		expect(schema.safeParse(withRow(0, { [field]: min, weight: 80 })).success).toBe(true);
		expect(schema.safeParse(withRow(0, { [field]: max })).success).toBe(true);

		const result = schema.safeParse(withRow(0, { [field]: beyond }));

		expect(issuePaths(result)).toEqual([`stations.0.${field}`]);
		expect(issueMessages(result)).toEqual([message]);
	});

	it('rejects negative fuel', () => {
		const result = schema.safeParse(withRow(1, { fuel: -1 }));

		expect(issuePaths(result)).toEqual(['stations.1.fuel']);
		expect(issueMessages(result)).toEqual(['Fuel cannot be negative']);
	});

	// 10,000 kg ÷ 0.718958647 kg/L (AVGAS) = 13,909.006 L
	it('rejects fuel weighing more than 10,000 kg', () => {
		expect(schema.safeParse(withRow(1, { fuel: 13909 })).success).toBe(true);

		const result = schema.safeParse(withRow(1, { fuel: 13909.01 }));

		expect(issuePaths(result)).toEqual(['stations.1.fuel']);
		expect(issueMessages(result)).toEqual(['Fuel weight cannot be greater than 10,000.00 kg']);
	});

	// 10,000 kg = 22,046.226 lb: AVGAS 22,046.226 / 6 = 3,674.371 US gal; Jet A / 6.68 = 3,300.33.
	it('checks the fuel weight with the fuel type and shows it in the weight unit', () => {
		const lbSchema = schemaIn({ weight: 'lb', fuel: 'usgal' });
		const jetA = { fuelType: 'jetA' };

		expect(lbSchema.safeParse(withRow(1, { fuel: 3674.37 })).success).toBe(true);
		expect(issueMessages(lbSchema.safeParse(withRow(1, { fuel: 3674.38 })))).toEqual([
			'Fuel weight cannot be greater than 22,046.22 lb',
		]);
		expect(lbSchema.safeParse({ ...withRow(1, { fuel: 3300.33 }), ...jetA }).success).toBe(
			true
		);
		expect(lbSchema.safeParse({ ...withRow(1, { fuel: 3300.34 }), ...jetA }).success).toBe(
			false
		);
	});

	it('accepts fuel entered in lb up to 22,046.22 lb', () => {
		const lbSchema = schemaIn({ weight: 'lb', fuel: 'lb' });

		expect(lbSchema.safeParse(withRow(1, { fuel: 22046.22 })).success).toBe(true);
		expect(issueMessages(lbSchema.safeParse(withRow(1, { fuel: 22046.23 })))).toEqual([
			'Fuel weight cannot be greater than 22,046.22 lb',
		]);
	});

	it.each([
		[0, 'Maximum takeoff weight must be greater than 0.00 kg'],
		[10000.01, 'Maximum takeoff weight cannot be greater than 10,000.00 kg'],
	])('rejects a maximum takeoff weight of %d', (value, message) => {
		const result = schema.safeParse({ ...base, maxTakeoffWeight: value });

		expect(issueFields(result)).toEqual(['maxTakeoffWeight']);
		expect(issueMessages(result)).toEqual([message]);
	});

	it('accepts a maximum takeoff weight of 10,000 kg below the total weight', () => {
		expect(schema.safeParse({ ...base, maxTakeoffWeight: 10000 }).success).toBe(true);
		expect(schema.safeParse({ ...base, maxTakeoffWeight: 1 }).success).toBe(true);
	});

	it('rejects a total weight of 0 once', () => {
		const result = schema.safeParse({
			...base,
			stations: [
				{ ...weightRow, weight: 0 },
				{ ...fuelRow, fuel: 0 },
			],
		});

		expect(issuePaths(result)).toEqual(['stations']);
		expect(issueMessages(result)).toEqual(['Total weight must be greater than 0']);
	});

	it('checks the total weight only when every row is valid', () => {
		const result = schema.safeParse({
			...base,
			stations: [
				{ ...weightRow, weight: 0, arm: 20001 },
				{ ...fuelRow, fuel: 0 },
			],
		});

		expect(issuePaths(result)).toEqual(['stations.0.arm']);
	});

	it('reports issues in several rows', () => {
		const result = schema.safeParse({
			...base,
			stations: [
				{ ...weightRow, weight: -1 },
				{ ...fuelRow, fuel: '' },
			],
		});

		expect(issuePaths(result)).toEqual(['stations.0.weight', 'stations.1.fuel']);
	});

	// Zod 3.22 z.preprocess skips its inner schema once any earlier field has an issue.
	it.fails('BUG: reports an invalid maximum takeoff weight together with a station issue', () => {
		const result = schema.safeParse({
			...withRow(0, { weight: -1 }),
			maxTakeoffWeight: 0,
		});

		expect(issuePaths(result)).toEqual(['stations.0.weight', 'maxTakeoffWeight']);
	});

	it('coerces numeric strings', () => {
		expect(
			schema.parse({
				stations: [
					{ ...weightRow, weight: '80.5', arm: '-310' },
					{ ...fuelRow, fuel: '100', arm: '1900' },
				],
				fuelType: 'avgas',
				maxTakeoffWeight: '1200',
			})
		).toEqual({
			stations: [
				{ ...weightRow, weight: 80.5, arm: -310 },
				{ ...fuelRow, fuel: 100, arm: 1900 },
			],
			fuelType: 'avgas',
			maxTakeoffWeight: 1200,
		});
	});

	// 10,000 kg = 22,046.226 lb; 20,000 mm = 787.4016 in = 20.000 m = 2,000.0 cm.
	it.each([
		[
			{ weight: 'lb' },
			'weight',
			22046.22,
			22046.23,
			'Weight cannot be greater than 22,046.22 lb',
		],
		[{ arm: 'in' }, 'arm', 787.4, 787.41, 'Arm cannot be greater than 787.40 in'],
		[{ arm: 'in' }, 'arm', -787.4, -787.41, 'Arm cannot be lower than -787.40 in'],
		[{ arm: 'm' }, 'arm', 20, 20.001, 'Arm cannot be greater than 20.000 m'],
		[{ arm: 'cm' }, 'arm', 2000, 2000.1, 'Arm cannot be greater than 2,000.0 cm'],
	] as const)(
		'shows the limit in %j: accepts %s of %d and rejects %d',
		(units, field, limit, beyond, message) => {
			const unitSchema = schemaIn(units);
			const withValue = (value: number) => ({
				...base,
				stations: [{ ...weightRow, [field]: value }],
			});

			expect(unitSchema.safeParse(withValue(limit)).success).toBe(true);

			const result = unitSchema.safeParse(withValue(beyond));

			expect(issuePaths(result)).toEqual([`stations.0.${field}`]);
			expect(issueMessages(result)).toEqual([message]);
		}
	);

	it('shows the maximum takeoff weight limit in lb', () => {
		const result = schemaIn({ weight: 'lb' }).safeParse({
			...base,
			maxTakeoffWeight: 22046.23,
		});

		expect(issueMessages(result)).toEqual([
			'Maximum takeoff weight cannot be greater than 22,046.22 lb',
		]);
	});

	it('accepts the form values of the limits set from base units', () => {
		const stored = {
			stations: [
				{ ...weightRow, weight: 10000, arm: 20000 },
				{ ...weightRow, weight: 0, arm: -20000 },
				{ ...fuelRow, fuel: 10000 / ((6 * 0.45359237) / 3.785411784) },
			],
			fuelType: 'avgas' as const,
			maxTakeoffWeight: 10000,
		};

		for (const units of [
			{ ...BASE_UNITS, weight: 'lb', arm: 'in', fuel: 'usgal' },
			{ ...BASE_UNITS, weight: 'lb', arm: 'm', fuel: 'lb' },
			{ ...BASE_UNITS, arm: 'cm', fuel: 'kg' },
		] as const) {
			const formData = formDataFromBaseUnits(
				stored,
				{
					stations: { weight: 'weight', fuel: 'fuel', arm: 'arm' },
					maxTakeoffWeight: 'weight',
				},
				units,
				getFuelUnitContext
			);

			expect(createWeightAndBalanceFormDataSchema(units).safeParse(formData).success).toBe(
				true
			);
		}
	});
});

describe('oneRepMaxFormDataSchema', () => {
	const schema = oneRepMaxFormDataSchema;
	const base = { weight: 100, reps: 5 };

	it('accepts valid input', () => {
		expect(schema.parse(base)).toEqual(base);
	});

	itRejectsMissingFields(schema, base);

	itRejectsNegativeFields(schema, base, ['weight', 'reps']);

	it.each([
		['weight', 0.01, 0, 'Weight must be greater than 0.00 kg'],
		['weight', 1000, 1000.01, 'Weight cannot be greater than 1,000.00 kg'],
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
		['weight', 0.01, 0, 'Weight must be greater than 0.00 lb'],
		['weight', 2204.62, 2204.63, 'Weight cannot be greater than 2,204.62 lb'],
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

		expect(issueMessages(result)).toEqual(['Invalid temperature unit']);
	});

	it('rejects an unknown currency', () => {
		const result = userPreferencesSchema.safeParse({ ...base, currency: 'btc' });

		expect(issueMessages(result)).toEqual(['Invalid currency']);
	});

	it('rejects an unknown theme', () => {
		const result = userPreferencesSchema.safeParse({ ...base, theme: 'neon' });

		expect(issueMessages(result)).toEqual(['Invalid theme']);
	});

	it.each(['en', 'fi', 'sv'])('accepts the locale %s', (locale) => {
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
});

describe('preferencesFormSchema', () => {
	const base = {
		locale: 'fi',
		currency: 'eur',
		units: {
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
		},
	};

	it('accepts valid input without a theme', () => {
		expect(preferencesFormSchema.parse(base)).toEqual(base);
	});

	it('drops the theme', () => {
		expect(preferencesFormSchema.parse({ ...base, theme: 'dark' })).toEqual(base);
	});

	it('rejects an unknown locale', () => {
		const result = preferencesFormSchema.safeParse({ ...base, locale: 'de' });

		expect(issueFields(result)).toEqual(['locale']);
		expect(issueMessages(result)).toEqual(['Invalid language']);
	});

	it('rejects an unknown currency', () => {
		const result = preferencesFormSchema.safeParse({ ...base, currency: 'btc' });

		expect(issueFields(result)).toEqual(['currency']);
		expect(issueMessages(result)).toEqual(['Invalid currency']);
	});

	it('rejects an unknown unit with the path of the unit field', () => {
		const result = preferencesFormSchema.safeParse({
			...base,
			units: { ...base.units, speed: 'furlongs' },
		});

		expect(result.success ? [] : result.error.issues.map((issue) => issue.path)).toEqual([
			['units', 'speed'],
		]);
		expect(issueMessages(result)).toEqual(['Invalid speed unit']);
	});

	itRejectsMissingFields(preferencesFormSchema, base);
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
		).toEqual(['Yritysten määrä: arvon on oltava kokonaisluku']);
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

	it('uses whole sentences for cross-field messages', () => {
		const crosswindKt = schemas.createCrosswindFormDataSchema(BASE_UNITS, tFi);

		expect(issueMessages(crosswindKt.safeParse({ ...crosswind, gustSpeed: 15 }))).toEqual([
			'Puuskanopeuden on oltava suurempi kuin tuulen nopeus',
		]);
	});
});
