import type { percentageKinds } from '@/constants/data';
import type {
	createAnnualizedReturnFormDataSchema,
	createBreakEvenPointFormDataSchema,
	createCalculationNameFormDataSchema,
	createCalculationNameStringSchema,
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
	createUserPreferencesSchema,
	createWeightAndBalanceFormDataSchema,
	createWindTriangleFormDataSchema,
} from '@/schemas';
import {
	AnnualizedReturnCalculation,
	BreakEvenPointCalculation,
	CaloriesBurnedCalculation,
	CloudBaseCalculation,
	CompoundInterestCalculation,
	CrosswindCalculation,
	DensityAltitudeCalculation,
	DescentPlanningCalculation,
	DividendYieldCalculation,
	DollarCostAverageCalculation,
	EnterpriseValueCalculation,
	EventProbabilityCalculation,
	FuelPlanningCalculation,
	GlideDistanceCalculation,
	HeadingCalculation,
	HeartRateZonesCalculation,
	InvestmentTimeCalculation,
	LiquidationPriceCalculation,
	MarkupCalculation,
	OneRepMaxCalculation,
	PresentValueCalculation,
	PriceToEarningsRatioCalculation,
	RunningPaceCalculation,
	TimeSpeedDistanceCalculation,
	TrueAirspeedCalculation,
	TurnPerformanceCalculation,
	WeightAndBalanceCalculation,
	WindTriangleCalculation,
} from '@prisma/client';
import { z } from 'zod';

export interface IHasId {
	id: string;
}

export interface IHasName {
	name: string;
}

export interface IHasFormData<TFormData> extends IHasId {
	formData: TFormData;
}

export interface IHasFormDataAndName<TFormData> extends IHasFormData<TFormData>, IHasName {}

// A calculation as the save API stores it, whichever collection it is in.
export interface SavedCalculation<TFormData = unknown> extends IHasFormDataAndName<TFormData> {
	userId: string;
	createdAt: Date;
	updatedAt: Date;
}

export type ICalculationNameString = z.infer<ReturnType<typeof createCalculationNameStringSchema>>;

export type ICalculationNameFormData = z.infer<
	ReturnType<typeof createCalculationNameFormDataSchema>
>;

export type IPreferencesFormData = z.infer<ReturnType<typeof createUserPreferencesSchema>>;

// Break Even Point Calculator
export type IBreakEvenPointFormData = z.infer<
	ReturnType<typeof createBreakEvenPointFormDataSchema>
>;

export interface BreakEvenPointReportProps extends IBreakEvenPointFormData {
	breakEvenPointUnits: number;
	breakEvenPointMoney: number;
	contributionMarginMoney: number;
	contributionMarginPercent: number;
}

// Markup Calculator
export type IMarkupFormData = z.infer<ReturnType<typeof createMarkupFormDataSchema>>;

export interface MarkupReportProps extends IMarkupFormData {
	profit: number;
	markup: number;
}

// Investment Time Calculation
export type IInvestmentTimeFormData = z.infer<
	ReturnType<typeof createInvestmentTimeFormDataSchema>
>;

export interface InvestmentTimeReportProps extends IInvestmentTimeFormData {
	yearsRequired: number;
	monthsRequired: number;
	daysRequired: number;
}

// Present Value Calculation
export type IPresentValueFormData = z.infer<ReturnType<typeof createPresentValueFormDataSchema>>;

export interface PresentValueReportProps extends IPresentValueFormData {
	presentValue: number;
}

// Annualized Return Calculation
export type IAnnualizedReturnFormData = z.infer<
	ReturnType<typeof createAnnualizedReturnFormDataSchema>
>;

export interface AnnualizedReturnReportProps extends IAnnualizedReturnFormData {
	annualizedReturn: number;
	percentReturn: number;
}

// Compound Interest Calculation
export type ICompoundInterestFormData = z.infer<
	ReturnType<typeof createCompoundInterestFormDataSchema>
>;

export interface CompoundInterestReportProps extends ICompoundInterestFormData {
	totalContribution: number;
	futureValue: number;
	totalProfit: number;
	totalReturn: number;
	principal: number;
	additionalContributions: number;
	depositting: boolean;
	totalReturnPercent: number;
}

// Event Probability Calculation
export type IEventProbabilityFormData = z.infer<
	ReturnType<typeof createEventProbabilityFormDataSchema>
>;

export interface EventProbabilityReportProps extends IEventProbabilityFormData {
	atLeastOnceProbabilityPercent: number;
	moreThanOnceProbabilityPercent: number;
	exactlyOnceProbabilityPercent: number;
	neverOccuresProbabilityPercent: number;
}

// Price to Earnings Ratio Calculation
export type IPriceToEarningsRatioFormData = z.infer<
	ReturnType<typeof createPriceToEarningsRatioFormDataSchema>
>;

export interface PriceToEarningsRatioReportProps extends IPriceToEarningsRatioFormData {
	peRatio: number;
}

// Dollar Cost Average Calculation
export type IDollarCostAverageFormData = z.infer<
	ReturnType<typeof createDollarCostAverageFormDataSchema>
>;

export interface DollarCostAverageReportProps extends IDollarCostAverageFormData {
	newSharePrice: number;
	dollarCostAverage: number;
	totalShares: number;
	totalInvested: number;
	totalReturnPercent: number;
	endingValue: number;
	totalReturn: number;
	AbosluteReturnPercent: number;
}

// Enterprise Value Calculation
export type IEnterpriseValueFormData = z.infer<
	ReturnType<typeof createEnterpriseValueFormDataSchema>
>;

export interface EnterpriseValueReportProps extends IEnterpriseValueFormData {
	marketCap: number;
	enterpriseValue: number;
}

// Liquidation Price Calculation
export type ILiquidationPriceFormData = z.infer<
	ReturnType<typeof createLiquidationPriceFormDataSchema>
>;

export interface LiquidationPriceReportProps extends ILiquidationPriceFormData {
	liquidationPrice: number;
	priceChangePercent: number;
}

// Dividend Yield Calculation
export type IDividendYieldFormData = z.infer<ReturnType<typeof createDividendYieldFormDataSchema>>;

export interface DividendYieldReportProps extends IDividendYieldFormData {
	annualizedDividend: number;
	dividendYieldPercent: number;
}

// Crosswind Calculation
export type ICrosswindFormData = z.infer<ReturnType<typeof createCrosswindFormDataSchema>>;

export interface CrosswindReportProps extends ICrosswindFormData {
	windAngle: number;
	crosswind: number;
	headwind: number;
	gustCrosswind?: number;
	gustHeadwind?: number;
}

// Wind Triangle Calculation
export type IWindTriangleFormData = z.infer<ReturnType<typeof createWindTriangleFormDataSchema>>;

export interface WindTriangleReportProps extends IWindTriangleFormData {
	windCorrectionAngle: number;
	trueHeading: number;
	groundspeed: number;
}

// Density Altitude Calculation
export type IDensityAltitudeFormData = z.infer<
	ReturnType<typeof createDensityAltitudeFormDataSchema>
>;

export interface DensityAltitudeReportProps extends IDensityAltitudeFormData {
	pressureAltitude: number;
	isaTemperature: number;
	isaDeviation: number;
	densityAltitude: number;
}

// Fuel Planning Calculation
export type IFuelPlanningFormData = z.infer<ReturnType<typeof createFuelPlanningFormDataSchema>>;

export interface FuelPlanningReportProps extends IFuelPlanningFormData {
	fuelDensity: number;
	tripFuel: number;
	reserveFuel: number;
	totalFuel: number;
	totalFuelMass: number;
}

// True Airspeed Calculation
export type ITrueAirspeedFormData = z.infer<ReturnType<typeof createTrueAirspeedFormDataSchema>>;

export interface TrueAirspeedReportProps extends ITrueAirspeedFormData {
	mach: number;
	trueAirspeed: number;
	// Null above the tropopause, where the ISA troposphere formulas don't apply.
	densityAltitude: number | null;
}

// Time Speed Distance Calculation
export type ITimeSpeedDistanceFormData = z.infer<
	ReturnType<typeof createTimeSpeedDistanceFormDataSchema>
>;

export interface TimeSpeedDistanceReportProps {
	solveFor: ITimeSpeedDistanceFormData['solveFor'];
	distance: number;
	groundspeed: number;
	time: number;
}

// Heading Calculation
export type IHeadingFormData = z.infer<ReturnType<typeof createHeadingFormDataSchema>>;

export interface HeadingReportProps extends IHeadingFormData {
	magneticHeading: number;
	// Null without a deviation correction.
	compassHeading: number | null;
}

// Cloud Base Calculation
export type ICloudBaseFormData = z.infer<ReturnType<typeof createCloudBaseFormDataSchema>>;

export interface CloudBaseReportProps extends ICloudBaseFormData {
	spread: number;
	cloudBaseAgl: number;
	// Null without an elevation.
	cloudBaseMsl: number | null;
}

// Glide Distance Calculation
export type IGlideDistanceFormData = z.infer<ReturnType<typeof createGlideDistanceFormDataSchema>>;

export interface GlideDistanceReportProps extends IGlideDistanceFormData {
	height: number;
	glideDistance: number;
	// Null without a glide true airspeed.
	groundspeed: number | null;
	glideTime: number | null;
	// ft/min
	descentRate: number | null;
}

// Turn Performance Calculation
export type ITurnPerformanceFormData = z.infer<
	ReturnType<typeof createTurnPerformanceFormDataSchema>
>;

export interface TurnPerformanceReportProps extends ITurnPerformanceFormData {
	rateOfTurn: number;
	turnRadius: number;
	loadFactor: number;
	fullTurnTime: number;
	standardRateBankAngle: number;
	// Null without a stall speed.
	stallSpeedInTurn: number | null;
}

// Descent Planning Calculation
export type IDescentPlanningFormData = z.infer<
	ReturnType<typeof createDescentPlanningFormDataSchema>
>;

export interface DescentPlanningReportProps extends Omit<
	IDescentPlanningFormData,
	'verticalSpeed' | 'descentAngle' | 'distance'
> {
	distance: number;
	verticalSpeed: number;
	descentAngle: number;
	descentTime: number;
	gradientPercent: number;
	gradientFeetPerNm: number;
}

// Weight and Balance Calculation
export type IWeightAndBalanceFormData = z.infer<
	ReturnType<typeof createWeightAndBalanceFormDataSchema>
>;

export interface WeightAndBalanceStationResult {
	name: string;
	type: IWeightAndBalanceFormData['stations'][number]['type'];
	// L; null for weight rows.
	fuel: number | null;
	// kg, fuel rows included.
	weight: number;
	arm: number;
	// kg·mm
	moment: number;
}

export interface WeightAndBalanceReportProps extends IWeightAndBalanceFormData {
	fuelDensity: number;
	stationResults: WeightAndBalanceStationResult[];
	totalWeight: number;
	totalMoment: number;
	// Null when the total weight is 0.
	centerOfGravity: number | null;
	// Null without a maximum takeoff weight.
	maxTakeoffWeightMargin: number | null;
	exceedsMaxTakeoffWeight: boolean | null;
}

// One-Rep Max Calculation
export type IOneRepMaxFormData = z.infer<ReturnType<typeof createOneRepMaxFormDataSchema>>;

export interface OneRepMaxPercentageRow {
	percentage: number;
	// kg
	load: number;
}

export interface OneRepMaxReportProps extends IOneRepMaxFormData {
	epley: number;
	brzycki: number;
	// Loads at percentages of the Epley 1RM.
	percentageRows: OneRepMaxPercentageRow[];
}

// Heart Rate Zones Calculation
export type IHeartRateZonesFormData = z.infer<
	ReturnType<typeof createHeartRateZonesFormDataSchema>
>;

export interface HeartRateZoneRow {
	zone: number;
	minPercent: number;
	maxPercent: number;
	// bpm, unrounded
	low: number;
	high: number;
}

export interface HeartRateZonesReportProps extends IHeartRateZonesFormData {
	maxHeartRateUsed: number;
	isMaxHeartRateMeasured: boolean;
	// Percentages of the heart rate reserve (Karvonen) when a resting heart rate is given.
	method: 'maxHeartRate' | 'heartRateReserve';
	zones: HeartRateZoneRow[];
}

// Calories Burned Calculation
export type ICaloriesBurnedFormData = z.infer<
	ReturnType<typeof createCaloriesBurnedFormDataSchema>
>;

export interface CaloriesBurnedReportProps extends ICaloriesBurnedFormData {
	met: number;
	// kcal
	calories: number;
}

// Running Pace Calculation
export type IRunningPaceFormData = z.infer<ReturnType<typeof createRunningPaceFormDataSchema>>;

// Base units: km, minutes and min/km.
export interface RunningPaceReportProps {
	solveFor: IRunningPaceFormData['solveFor'];
	distance: number;
	time: number;
	pace: number;
}

// Percentage Calculation
export type PercentageKind = (typeof percentageKinds)[number]['value'];
export type PercentageField = (typeof percentageKinds)[number]['fields'][number];

export type IPercentageFormData = z.infer<ReturnType<typeof createPercentageFormDataSchema>>;

export interface PercentageReportProps {
	kind: PercentageKind;
	// The two numbers of the question, in the order they are asked.
	inputs: (PercentageField & { value: number })[];
	result: number;
	// How much the number changed; null for the questions without a change.
	difference: number | null;
}

export type PercentageCalculation = SavedCalculation<IPercentageFormData>;

// SavedCalculation stands for every calculator in the shared collection: don't add new ones here.
export type CalculationType =
	| SavedCalculation
	| BreakEvenPointCalculation
	| MarkupCalculation
	| InvestmentTimeCalculation
	| PresentValueCalculation
	| AnnualizedReturnCalculation
	| CompoundInterestCalculation
	| EventProbabilityCalculation
	| PriceToEarningsRatioCalculation
	| DollarCostAverageCalculation
	| EnterpriseValueCalculation
	| LiquidationPriceCalculation
	| DividendYieldCalculation
	| CrosswindCalculation
	| WindTriangleCalculation
	| DensityAltitudeCalculation
	| FuelPlanningCalculation
	| TrueAirspeedCalculation
	| TimeSpeedDistanceCalculation
	| HeadingCalculation
	| CloudBaseCalculation
	| GlideDistanceCalculation
	| TurnPerformanceCalculation
	| DescentPlanningCalculation
	| WeightAndBalanceCalculation
	| OneRepMaxCalculation
	| HeartRateZonesCalculation
	| CaloriesBurnedCalculation
	| RunningPaceCalculation;
