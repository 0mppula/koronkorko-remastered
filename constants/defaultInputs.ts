import type {
	IDescentPlanningFormData,
	IPercentageFormData,
	IRunningPaceFormData,
	ITimeSpeedDistanceFormData,
} from '@/types/calculations';

// Default inputs of the calculators that answer several questions. Each question hides some fields,
// but they have a default too, so that every question shows the same example from another side.

// 15% of 80 is 12, and 80 + 15% is 92.
export const percentageDefaultValues: IPercentageFormData = {
	kind: 'percentOf',
	percentage: 15,
	part: 12,
	total: 80,
	from: 80,
	to: 92,
};

// Base units: NM, kt and minutes. FAA PHAK example: 210 NM at 140 kt.
export const timeSpeedDistanceDefaultValues: ITimeSpeedDistanceFormData = {
	solveFor: 'time',
	distance: 210,
	groundspeed: 140,
	time: 90,
};

// Base units: ft, kt, ft/min, degrees and NM. FAA IPH p. 3-4: lose 6,000 ft at 120 kt and 600 fpm.
export const descentPlanningDefaultValues: IDescentPlanningFormData = {
	solveFor: 'topOfDescent',
	descentInput: 'verticalSpeed',
	currentAltitude: 7000,
	targetAltitude: 1000,
	groundspeed: 120,
	verticalSpeed: 600,
	descentAngle: 3,
	distance: 20,
};

// Base units: km, minutes and min/km.
export const runningPaceDefaultValues: IRunningPaceFormData = {
	solveFor: 'pace',
	distance: 10,
	time: 50,
	pace: 5,
};
