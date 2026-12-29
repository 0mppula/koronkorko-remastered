import { CalculatorId, calculators } from '@/constants/calculators';

// API URLs
export const MARKUP_CALCULATIONS_API_URL = '/api/markup-calculations' as const;
export const ANNUALIZED_RETURN_CALCULATIONS_API_URL =
	'/api/annualized-return-calculations' as const;
export const BREAK_EVEN_POINT_CALCULATIONS_API_URL = '/api/break-even-point-calculations' as const;
export const COMPOUND_INTEREST_CALCULATIONS_API_URL =
	'/api/compound-interest-calculations' as const;
export const INVESTMENT_TIME_CALCULATIONS_API_URL = '/api/investment-time-calculations' as const;
export const PRESENT_VALUE_CALCULATIONS_API_URL = '/api/present-value-calculations' as const;
export const EVENT_PROBABILITY_CALCULATIONS_API_URL =
	'/api/event-probability-calculations' as const;
export const PRICE_TO_EARNINGS_RATIO_CALCULATIONS_API_URL =
	'/api/price-to-earnings-ratio-calculations' as const;
export const DOLLAR_COST_AVERAGE_CALCULATIONS_API_URL =
	'/api/dollar-cost-average-calculations' as const;
export const ENTERPRICE_VALUE_CALCULATIONS_API_URL = '/api/enterprise-value-calculations' as const;
export const LIQUIDATION_PRICE_CALCULATIONS_API_URL =
	'/api/liquidation-price-calculations' as const;
export const DIVIDEND_YIELD_CALCULATIONS_API_URL = '/api/dividend-yield-calculations' as const;
export const CROSSWIND_CALCULATIONS_API_URL = '/api/crosswind-calculations' as const;
export const WIND_TRIANGLE_CALCULATIONS_API_URL = '/api/wind-triangle-calculations' as const;
export const DENSITY_ALTITUDE_CALCULATIONS_API_URL = '/api/density-altitude-calculations' as const;
export const FUEL_PLANNING_CALCULATIONS_API_URL = '/api/fuel-planning-calculations' as const;
export const TRUE_AIRSPEED_CALCULATIONS_API_URL = '/api/true-airspeed-calculations' as const;
export const TIME_SPEED_DISTANCE_CALCULATIONS_API_URL =
	'/api/time-speed-distance-calculations' as const;
export const HEADING_CALCULATIONS_API_URL = '/api/heading-calculations' as const;
export const CLOUD_BASE_CALCULATIONS_API_URL = '/api/cloud-base-calculations' as const;
export const GLIDE_DISTANCE_CALCULATIONS_API_URL = '/api/glide-distance-calculations' as const;
export const TURN_PERFORMANCE_CALCULATIONS_API_URL = '/api/turn-performance-calculations' as const;
export const DESCENT_PLANNING_CALCULATIONS_API_URL = '/api/descent-planning-calculations' as const;
export const WEIGHT_AND_BALANCE_CALCULATIONS_API_URL =
	'/api/weight-and-balance-calculations' as const;
export const ONE_REP_MAX_CALCULATIONS_API_URL = '/api/one-rep-max-calculations' as const;
export const HEART_RATE_ZONES_CALCULATIONS_API_URL = '/api/heart-rate-zones-calculations' as const;
export const CALORIES_BURNED_CALCULATIONS_API_URL = '/api/calories-burned-calculations' as const;
export const RUNNING_PACE_CALCULATIONS_API_URL = '/api/running-pace-calculations' as const;
export const ACCOUNT_API_URL = '/api/account' as const;
export const ACCOUNT_DATA_API_URL = '/api/account/data' as const;
export const CONSENTS_API_URL = '/api/consents' as const;

// Tanstack query keys
export const USER_QUERY_KEY = 'user' as const;
export const ACCOUNT_QUERY_KEY = 'account' as const;
export const SUBSCRIPTION_QUERY_KEY = 'subscription' as const;
export const MARKUP_CALCULATIONS_QUERY_KEY = 'markup-calculations' as const;
export const ANNUALIZED_RETURN_CALCULATIONS_QUERY_KEY = 'annualized-return-calculations' as const;
export const BREAK_EVEN_POINT_CALCULATIONS_QUERY_KEY = 'break-even-point-calculations' as const;
export const COMPOUND_INTEREST_CALCULATIONS_QUERY_KEY = 'compound-interest-calculations' as const;
export const INVESTMENT_TIME_CALCULATIONS_QUERY_KEY = 'investment-time-calculations' as const;
export const PRESENT_VALUE_CALCULATIONS_QUERY_KEY = 'present-value-calculations' as const;
export const EVENT_PROBABILITY_CALCULATIONS_QUERY_KEY = 'event-probability-calculations' as const;
export const PRICE_TO_EARNINGS_RATIO_CALCULATIONS_QUERY_KEY =
	'price-to-earnings-ratio-calculations' as const;
export const DOLLAR_COST_AVERAGE_CALCULATIONS_QUERY_KEY =
	'dollar-cost-average-calculations' as const;
export const ENTERPRICE_VALUE_CALCULATIONS_QUERY_KEY = 'enterprise-value-calculations' as const;
export const LIQUIDATION_PRICE_CALCULATIONS_QUERY_KEY = 'liquidation-price-calculations' as const;
export const DIVIDEND_YIELD_CALCULATIONS_QUERY_KEY = 'dividend-yield-calculations' as const;
export const CROSSWIND_CALCULATIONS_QUERY_KEY = 'crosswind-calculations' as const;
export const WIND_TRIANGLE_CALCULATIONS_QUERY_KEY = 'wind-triangle-calculations' as const;
export const DENSITY_ALTITUDE_CALCULATIONS_QUERY_KEY = 'density-altitude-calculations' as const;
export const FUEL_PLANNING_CALCULATIONS_QUERY_KEY = 'fuel-planning-calculations' as const;
export const TRUE_AIRSPEED_CALCULATIONS_QUERY_KEY = 'true-airspeed-calculations' as const;
export const TIME_SPEED_DISTANCE_CALCULATIONS_QUERY_KEY =
	'time-speed-distance-calculations' as const;
export const HEADING_CALCULATIONS_QUERY_KEY = 'heading-calculations' as const;
export const CLOUD_BASE_CALCULATIONS_QUERY_KEY = 'cloud-base-calculations' as const;
export const GLIDE_DISTANCE_CALCULATIONS_QUERY_KEY = 'glide-distance-calculations' as const;
export const TURN_PERFORMANCE_CALCULATIONS_QUERY_KEY = 'turn-performance-calculations' as const;
export const DESCENT_PLANNING_CALCULATIONS_QUERY_KEY = 'descent-planning-calculations' as const;
export const WEIGHT_AND_BALANCE_CALCULATIONS_QUERY_KEY = 'weight-and-balance-calculations' as const;
export const ONE_REP_MAX_CALCULATIONS_QUERY_KEY = 'one-rep-max-calculations' as const;
export const HEART_RATE_ZONES_CALCULATIONS_QUERY_KEY = 'heart-rate-zones-calculations' as const;
export const CALORIES_BURNED_CALCULATIONS_QUERY_KEY = 'calories-burned-calculations' as const;
export const RUNNING_PACE_CALCULATIONS_QUERY_KEY = 'running-pace-calculations' as const;

export const SAVE_CALCULATION_MUTATION_KEY = 'saveCalculation' as const;

type CollectionOf<TUrl extends string> = TUrl extends `${infer TName}-calculator`
	? `${TName}-calculations`
	: never;

// The name of a calculator in the save API, e.g. 'crosswind-calculations'. Also its query key.
export type CalculationsCollection = CollectionOf<(typeof calculators)[number]['url']>;
export type CalculationsApiUrl = `/api/${CalculationsCollection}`;

export const getCalculationsQueryKey = (id: CalculatorId) => {
	const { url } = calculators.find((calculator) => calculator.id === id)!;

	return url.replace(/-calculator$/, '-calculations') as CalculationsCollection;
};

export const getCalculationsApiUrl = (id: CalculatorId): CalculationsApiUrl =>
	`/api/${getCalculationsQueryKey(id)}`;
