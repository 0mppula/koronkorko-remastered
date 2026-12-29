import {
	CaloriesBurnedReportProps,
	HeartRateZonesReportProps,
	ICaloriesBurnedFormData,
	IHeartRateZonesFormData,
	IOneRepMaxFormData,
	IRunningPaceFormData,
	OneRepMaxReportProps,
	RunningPaceReportProps,
} from '@/types/calculations';
import { getFitnessActivity } from '@/lib/utils';

const ONE_REP_MAX_PERCENTAGES = [95, 90, 85, 80, 75, 70, 65, 60, 55, 50] as const;

export const calculateOneRepMax = (formData: IOneRepMaxFormData): OneRepMaxReportProps => {
	const { weight, reps } = formData;

	// Epley w(1 + r/30) for r > 1, Brzycki w·36/(37 − r) (Wikipedia, "One-repetition maximum").
	const epley = reps === 1 ? weight : weight * (1 + reps / 30);
	const brzycki = (weight * 36) / (37 - reps);

	return {
		...formData,
		epley,
		brzycki,
		percentageRows: ONE_REP_MAX_PERCENTAGES.map((percentage) => ({
			percentage,
			load: (epley * percentage) / 100,
		})),
	};
};

// Polar's five zones, as percentages of HRmax (or of the heart rate reserve with Karvonen).
const HEART_RATE_ZONES = [
	{ zone: 1, minPercent: 50, maxPercent: 60 },
	{ zone: 2, minPercent: 60, maxPercent: 70 },
	{ zone: 3, minPercent: 70, maxPercent: 80 },
	{ zone: 4, minPercent: 80, maxPercent: 90 },
	{ zone: 5, minPercent: 90, maxPercent: 100 },
] as const;

// Tanaka, Monahan and Seals (2001): 208 − 0.7 × age; 7/10 keeps half-bpm results exact.
export const estimateMaxHeartRate = (age: number): number => 208 - (7 * age) / 10;

export const calculateHeartRateZones = (
	formData: IHeartRateZonesFormData
): HeartRateZonesReportProps => {
	const { age, restingHeartRate, maxHeartRate } = formData;

	const maxHeartRateUsed = maxHeartRate ?? estimateMaxHeartRate(age);
	const rest = restingHeartRate ?? 0;
	// Karvonen: rest + % × (max − rest); without a resting heart rate, % of max.
	const heartRateAt = (percent: number) => rest + (percent * (maxHeartRateUsed - rest)) / 100;

	return {
		...formData,
		maxHeartRateUsed,
		isMaxHeartRateMeasured: maxHeartRate != null,
		method: restingHeartRate != null ? 'heartRateReserve' : 'maxHeartRate',
		zones: HEART_RATE_ZONES.map(({ zone, minPercent, maxPercent }) => ({
			zone,
			minPercent,
			maxPercent,
			low: heartRateAt(minPercent),
			high: heartRateAt(maxPercent),
		})),
	};
};

// 2024 Adult Compendium (pacompendium.com): 1 MET = 1 kcal/kg/h, so kcal = MET × kg × h.
export const calculateCaloriesBurned = (
	formData: ICaloriesBurnedFormData
): CaloriesBurnedReportProps => {
	const { activity, bodyWeight, duration } = formData;
	const { met } = getFitnessActivity(activity);

	return {
		...formData,
		met,
		calories: (met * bodyWeight * duration) / 60,
	};
};

export const calculateRunningPace = (formData: IRunningPaceFormData): RunningPaceReportProps => {
	const { solveFor } = formData;
	const distance = formData.distance ?? NaN;
	const time = formData.time ?? NaN;
	const pace = formData.pace ?? NaN;

	// Pace is time per distance by definition (min/km = min ÷ km).
	switch (solveFor) {
		case 'pace':
			return { solveFor, distance, time, pace: time / distance };
		case 'time':
			return { solveFor, distance, time: pace * distance, pace };
		case 'distance':
			return { solveFor, distance: time / pace, time, pace };
	}
};
