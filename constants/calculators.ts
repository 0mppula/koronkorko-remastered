export const calculatorCategories = [
	{ value: 'finance' },
	{ value: 'aviation' },
	{ value: 'fitness' },
	{ value: 'everyday' },
] as const;

export type CalculatorCategory = (typeof calculatorCategories)[number]['value'];

export const calculators = [
	{
		id: 'compoundInterest',
		url: 'compound-interest-calculator',
		category: 'finance',
	},
	{
		id: 'annualizedReturn',
		url: 'annualized-return-calculator',
		category: 'finance',
	},
	{
		id: 'presentValue',
		url: 'present-value-calculator',
		category: 'finance',
	},
	{
		id: 'investmentTime',
		url: 'investment-time-calculator',
		category: 'finance',
	},
	{
		id: 'breakEvenPoint',
		url: 'break-even-point-calculator',
		category: 'finance',
	},
	{
		id: 'markup',
		url: 'markup-calculator',
		category: 'finance',
	},
	{
		id: 'eventProbability',
		url: 'event-probability-calculator',
		category: 'finance',
	},
	{
		id: 'priceToEarningsRatio',
		url: 'price-to-earnings-ratio-calculator',
		category: 'finance',
	},
	{
		id: 'dollarCostAverage',
		url: 'dollar-cost-average-calculator',
		category: 'finance',
	},
	{
		id: 'enterpriseValue',
		url: 'enterprise-value-calculator',
		category: 'finance',
	},
	{
		id: 'liquidationPrice',
		url: 'liquidation-price-calculator',
		category: 'finance',
	},
	{
		id: 'dividendYield',
		url: 'dividend-yield-calculator',
		category: 'finance',
	},
	{
		id: 'crosswind',
		url: 'crosswind-calculator',
		category: 'aviation',
	},
	{
		id: 'windTriangle',
		url: 'wind-triangle-calculator',
		category: 'aviation',
	},
	{
		id: 'densityAltitude',
		url: 'density-altitude-calculator',
		category: 'aviation',
	},
	{
		id: 'fuelPlanning',
		url: 'fuel-planning-calculator',
		category: 'aviation',
	},
	{
		id: 'trueAirspeed',
		url: 'true-airspeed-calculator',
		category: 'aviation',
	},
	{
		id: 'timeSpeedDistance',
		url: 'time-speed-distance-calculator',
		category: 'aviation',
	},
	{
		id: 'heading',
		url: 'heading-calculator',
		category: 'aviation',
	},
	{
		id: 'cloudBase',
		url: 'cloud-base-calculator',
		category: 'aviation',
	},
	{
		id: 'glideDistance',
		url: 'glide-distance-calculator',
		category: 'aviation',
	},
	{
		id: 'turnPerformance',
		url: 'turn-performance-calculator',
		category: 'aviation',
	},
	{
		id: 'descentPlanning',
		url: 'descent-planning-calculator',
		category: 'aviation',
	},
	{
		id: 'weightAndBalance',
		url: 'weight-and-balance-calculator',
		category: 'aviation',
	},
	{
		id: 'oneRepMax',
		url: 'one-rep-max-calculator',
		category: 'fitness',
	},
	{
		id: 'heartRateZones',
		url: 'heart-rate-zones-calculator',
		category: 'fitness',
	},
	{
		id: 'caloriesBurned',
		url: 'calories-burned-calculator',
		category: 'fitness',
	},
	{
		id: 'runningPace',
		url: 'running-pace-calculator',
		category: 'fitness',
	},
	{
		id: 'percentage',
		url: 'percentage-calculator',
		category: 'everyday',
	},
] as const;

export type CalculatorId = (typeof calculators)[number]['id'];
