import { describe, expect, it } from 'vitest';

import {
	calculateCaloriesBurned,
	calculateHeartRateZones,
	calculateOneRepMax,
	calculateRunningPace,
	estimateMaxHeartRate,
} from '@/lib/calculatorFns/fitness';
import {
	BASE_UNITS,
	formDataToBaseUnits,
	formatBaseValue,
	fromBaseUnit,
	UnitFields,
} from '@/lib/units';
import { ICaloriesBurnedFormData, IRunningPaceFormData } from '@/types/calculations';

// Expected values come from standard formulas / published worked examples, not from running the code.

// Expected values: exact derivations of Epley w(1 + r/30) and Brzycki w·36/(37 − r), computed with
// Python decimal (/tmp/one_rep_max.py), and the Wikipedia "One-repetition maximum" example.
describe('calculateOneRepMax', () => {
	it.each([
		[100, 1, 100, 100],
		[100, 5, 116.666667, 112.5],
		[60, 8, 76, 74.482759],
		[100, 10, 133.333333, 133.333333],
		[100, 20, 166.666667, 211.764706],
	])('%d kg for %d reps gives Epley %d and Brzycki %d', (weight, reps, epley, brzycki) => {
		const result = calculateOneRepMax({ weight, reps });

		expect(result.epley).toBeCloseTo(epley, 6);
		expect(result.brzycki).toBeCloseTo(brzycki, 6);
	});

	// Wikipedia rounds to whole pounds: "approximately 120" and "approximately 116" for 100 lb × 6,
	// "133 pounds for both" for 100 lb × 10. Exact: 120 and 116.129032.
	it('matches the Wikipedia examples', () => {
		const sixReps = calculateOneRepMax({ weight: 100, reps: 6 });
		const tenReps = calculateOneRepMax({ weight: 100, reps: 10 });

		expect(sixReps.epley).toBeCloseTo(120, 9);
		expect(sixReps.brzycki).toBeCloseTo(116.129032, 6);
		expect(Math.abs(sixReps.brzycki - 116)).toBeLessThan(0.5);
		expect(Math.abs(tenReps.epley - 133)).toBeLessThan(0.5);
		expect(Math.abs(tenReps.brzycki - 133)).toBeLessThan(0.5);
	});

	// Independent check: the inverse formulas give back the weight lifted.
	it.each([2, 3, 4, 5, 6, 7, 8, 9, 10, 15, 20])('inverts both formulas at %d reps', (reps) => {
		const weight = 87.5;
		const { epley, brzycki } = calculateOneRepMax({ weight, reps });

		expect(epley / (1 + reps / 30)).toBeCloseTo(weight, 9);
		expect((brzycki * (37 - reps)) / 36).toBeCloseTo(weight, 9);
	});

	it('gives the loads from 95% down to 50% of the Epley 1RM', () => {
		const { percentageRows } = calculateOneRepMax({ weight: 100, reps: 5 });
		const expected = [
			[95, 110.833333],
			[90, 105],
			[85, 99.166667],
			[80, 93.333333],
			[75, 87.5],
			[70, 81.666667],
			[65, 75.833333],
			[60, 70],
			[55, 64.166667],
			[50, 58.333333],
		];

		expect(percentageRows.map(({ percentage }) => percentage)).toEqual(
			expected.map(([percentage]) => percentage)
		);
		percentageRows.forEach(({ load }, index) => {
			expect(load).toBeCloseTo(expected[index][1], 6);
		});
	});

	it('bases the table on the weight lifted for a single rep', () => {
		const { percentageRows } = calculateOneRepMax({ weight: 140, reps: 1 });

		expect(percentageRows[0].load).toBeCloseTo(133, 9);
		expect(percentageRows[9].load).toBeCloseTo(70, 9);
	});

	it('returns the inputs unchanged', () => {
		const formData = { weight: 123.4, reps: 7 };

		expect(calculateOneRepMax(formData)).toMatchObject(formData);
	});

	// 225 lb × 7/6 = 262.5 lb; 225 lb × 36/32 = 253.125 lb.
	it('works with a weight entered and shown in lb', () => {
		const formData = formDataToBaseUnits(
			{ weight: 225, reps: 5 },
			{ weight: 'weight' },
			{
				...BASE_UNITS,
				weight: 'lb',
			}
		);
		const result = calculateOneRepMax(formData);

		expect(result.weight).toBeCloseTo(102.05828325, 9);
		expect(fromBaseUnit(result.epley, 'weight', 'lb')).toBeCloseTo(262.5, 9);
		expect(fromBaseUnit(result.brzycki, 'weight', 'lb')).toBeCloseTo(253.125, 9);
		expect(formatBaseValue(result.epley, 'weight', 'lb')).toBe('262.50 lb');
	});
});

// Expected values: exact derivations of Tanaka 208 − 0.7 × age and Karvonen rest + % × (max − rest),
// computed with Python decimal (/tmp/heart_rate_zones.py), plus the Polar and Wikipedia examples.
describe('calculateHeartRateZones', () => {
	const bounds = (result: ReturnType<typeof calculateHeartRateZones>) =>
		result.zones.flatMap(({ low, high }) => [low, high]);

	it.each([
		[18, 195.4],
		[20, 194],
		[25, 190.5],
		[40, 180],
		[100, 138],
	])('estimates the maximum heart rate at age %d as %d', (age, expected) => {
		expect(estimateMaxHeartRate(age)).toBeCloseTo(expected, 9);
	});

	it('keeps a half-bpm estimate exact', () => {
		expect(estimateMaxHeartRate(25)).toBe(190.5);
	});

	it('gives the zones as percentages of the estimated maximum without a resting heart rate', () => {
		const result = calculateHeartRateZones({ age: 40 });

		expect(result.maxHeartRateUsed).toBe(180);
		expect(result.isMaxHeartRateMeasured).toBe(false);
		expect(result.method).toBe('maxHeartRate');
		expect(
			result.zones.map(({ zone, minPercent, maxPercent }) => [zone, minPercent, maxPercent])
		).toEqual([
			[1, 50, 60],
			[2, 60, 70],
			[3, 70, 80],
			[4, 80, 90],
			[5, 90, 100],
		]);
		expect(bounds(result)).toEqual([90, 108, 108, 126, 126, 144, 144, 162, 162, 180]);
	});

	it('gives the zones for age 20 (HRmax 194)', () => {
		const expected = [97, 116.4, 116.4, 135.8, 135.8, 155.2, 155.2, 174.6, 174.6, 194];

		bounds(calculateHeartRateZones({ age: 20 })).forEach((value, index) => {
			expect(value).toBeCloseTo(expected[index], 9);
		});
	});

	// Polar: zone 2 (60–70%) is "108–126 bpm" or "120–140 bpm" (HRmax 180 and 200).
	it('matches the Polar zone 2 examples', () => {
		const estimated = calculateHeartRateZones({ age: 40 }).zones[1];
		const measured = calculateHeartRateZones({ age: 40, maxHeartRate: 200 }).zones[1];

		expect([estimated.low, estimated.high]).toEqual([108, 126]);
		expect([measured.low, measured.high]).toEqual([120, 140]);
	});

	it('uses the measured maximum instead of the estimate', () => {
		const result = calculateHeartRateZones({ age: 40, maxHeartRate: 190 });

		expect(result.maxHeartRateUsed).toBe(190);
		expect(result.isMaxHeartRateMeasured).toBe(true);
		expect(result.zones[4].high).toBe(190);
	});

	it('keeps exact half-bpm bounds', () => {
		const result = calculateHeartRateZones({ age: 40, maxHeartRate: 181 });

		expect(result.zones[0].low).toBe(90.5);
		expect(result.zones[0].high).toBeCloseTo(108.6, 9);
	});

	// Wikipedia, "Heart rate" (Karvonen): HRmax 180, HRrest 70, 50% → 125 bpm.
	it('uses the heart rate reserve with a resting heart rate', () => {
		const result = calculateHeartRateZones({
			age: 40,
			restingHeartRate: 70,
			maxHeartRate: 180,
		});

		expect(result.method).toBe('heartRateReserve');
		expect(bounds(result)).toEqual([125, 136, 136, 147, 147, 158, 158, 169, 169, 180]);
	});

	it('uses the heart rate reserve with the estimated maximum', () => {
		const result = calculateHeartRateZones({ age: 40, restingHeartRate: 60 });

		expect(result.isMaxHeartRateMeasured).toBe(false);
		expect(bounds(result)).toEqual([120, 132, 132, 144, 144, 156, 156, 168, 168, 180]);
	});

	// Independent check: the inverse (bpm − rest) / (max − rest) gives back each percentage.
	it.each([
		[{ age: 25 }, 0],
		[{ age: 33, restingHeartRate: 57 }, 57],
		[{ age: 61, restingHeartRate: 48, maxHeartRate: 171 }, 48],
	])('inverts the zone bounds for %j', (formData, rest) => {
		const { maxHeartRateUsed, zones } = calculateHeartRateZones(formData);

		zones.forEach(({ minPercent, maxPercent, low, high }) => {
			expect(((low - rest) / (maxHeartRateUsed - rest)) * 100).toBeCloseTo(minPercent, 9);
			expect(((high - rest) / (maxHeartRateUsed - rest)) * 100).toBeCloseTo(maxPercent, 9);
		});
	});

	it('inverts the Tanaka estimate back to the age', () => {
		[18, 25, 40, 77, 100].forEach((age) => {
			expect((208 - estimateMaxHeartRate(age)) / 0.7).toBeCloseTo(age, 9);
		});
	});

	it('treats null optional fields (Prisma) as not given', () => {
		const result = calculateHeartRateZones({
			age: 40,
			restingHeartRate: null,
			maxHeartRate: null,
		});

		expect(result.method).toBe('maxHeartRate');
		expect(result.isMaxHeartRateMeasured).toBe(false);
		expect(result.maxHeartRateUsed).toBe(180);
	});

	it('returns the inputs unchanged', () => {
		const formData = { age: 52, restingHeartRate: 64, maxHeartRate: 175 };

		expect(calculateHeartRateZones(formData)).toMatchObject(formData);
	});
});

// 2024 Adult Compendium (pacompendium.com): 1 MET = 1 kcal/kg/h, so kcal = MET × kg × h. Expected
// values computed with Python decimal (/tmp/calories_burned.py); the source has no worked example.
describe('calculateCaloriesBurned', () => {
	it.each([
		{ activity: 'runningModerate', met: 9.3, kg: 70, min: 60, kcal: 651 },
		{ activity: 'swimmingFast', met: 9.8, kg: 70, min: 90, kcal: 1029 },
		{ activity: 'weightTraining', met: 3.5, kg: 80, min: 45, kcal: 210 },
		{ activity: 'runningFast', met: 11.8, kg: 500, min: 1440, kcal: 141600 },
		{ activity: 'yoga', met: 2.3, kg: 0.01, min: 1, kcal: 0.000383333333 },
	] as const)(
		'$activity, $kg kg for $min min is $kcal kcal',
		({ activity, met, kg, min, kcal }) => {
			const result = calculateCaloriesBurned({ activity, bodyWeight: kg, duration: min });

			expect(result.met).toBe(met);
			expect(result.calories).toBeCloseTo(kcal, 9);
		}
	);

	// Independent check: the calories per kg per hour give back the activity's MET.
	it.each([
		['walkingModerate', 3.8],
		['hiking', 5.3],
		['cyclingLeisure', 4.0],
		['rowingMachineModerate', 5.0],
	] as const)('gives back the MET of %s from the result', (activity, met) => {
		const { calories } = calculateCaloriesBurned({ activity, bodyWeight: 63.7, duration: 37 });

		expect(calories / (63.7 * (37 / 60))).toBeCloseTo(met, 12);
	});

	it('doubles the calories when the weight or the duration doubles', () => {
		const formData: ICaloriesBurnedFormData = {
			activity: 'cyclingModerate',
			bodyWeight: 72.5,
			duration: 50,
		};
		const { calories } = calculateCaloriesBurned(formData);

		expect(calculateCaloriesBurned({ ...formData, bodyWeight: 145 }).calories).toBeCloseTo(
			2 * calories,
			9
		);
		expect(calculateCaloriesBurned({ ...formData, duration: 100 }).calories).toBeCloseTo(
			2 * calories,
			9
		);
	});

	it('returns the inputs unchanged', () => {
		const formData: ICaloriesBurnedFormData = {
			activity: 'walkingBrisk',
			bodyWeight: 81.3,
			duration: 47.5,
		};

		expect(calculateCaloriesBurned(formData)).toMatchObject(formData);
	});

	// 150 lb × 0.45359237 = 68.0388555 kg; 4.8 × 68.0388555 × 0.5 h = 163.2932532 kcal.
	it('works with a body weight entered in lb', () => {
		const formData = formDataToBaseUnits<ICaloriesBurnedFormData>(
			{ activity: 'walkingBrisk', bodyWeight: 150, duration: 30 },
			{ bodyWeight: 'weight' },
			{ ...BASE_UNITS, weight: 'lb' }
		);
		const result = calculateCaloriesBurned(formData);

		expect(result.bodyWeight).toBeCloseTo(68.0388555, 9);
		expect(result.calories).toBeCloseTo(163.2932532, 9);
	});
});

// Expected values: /tmp/running_pace.py (Python decimal); pace = time / distance by definition.
describe('calculateRunningPace', () => {
	it('calculates the pace for 10 km in 50 min as 5 min/km', () => {
		expect(
			calculateRunningPace({ solveFor: 'pace', distance: 10, time: 50, pace: null })
		).toEqual({ solveFor: 'pace', distance: 10, time: 50, pace: 5 });
	});

	it('calculates the time for 5 km at 5.5 min/km as 27.5 min', () => {
		expect(
			calculateRunningPace({ solveFor: 'time', distance: 5, time: null, pace: 5.5 })
		).toEqual({ solveFor: 'time', distance: 5, time: 27.5, pace: 5.5 });
	});

	it('calculates the distance for 60 min at 4 min/km as 15 km', () => {
		expect(
			calculateRunningPace({ solveFor: 'distance', distance: null, time: 60, pace: 4 })
		).toEqual({ solveFor: 'distance', distance: 15, time: 60, pace: 4 });
	});

	it('ignores a hidden value in the solved field', () => {
		expect(
			calculateRunningPace({ solveFor: 'pace', distance: 10, time: 50, pace: 99 }).pace
		).toBe(5);
		expect(
			calculateRunningPace({ solveFor: 'time', distance: 5, time: -1, pace: 5.5 }).time
		).toBe(27.5);
		expect(
			calculateRunningPace({ solveFor: 'distance', distance: 999, time: 60, pace: 4 })
				.distance
		).toBe(15);
	});

	// Independent check: distance = time / pace and time = pace × distance give back the inputs.
	it('reproduces the inputs when a result is fed back in the other modes', () => {
		const start: IRunningPaceFormData = {
			solveFor: 'pace',
			distance: 21.0824064,
			time: 120,
			pace: null,
		};
		const { pace } = calculateRunningPace(start);

		expect(pace).toBeCloseTo(5.691949852556, 12);
		expect(
			calculateRunningPace({ ...start, solveFor: 'distance', distance: null, pace }).distance
		).toBeCloseTo(21.0824064, 12);
		expect(
			calculateRunningPace({ ...start, solveFor: 'time', time: null, pace }).time
		).toBeCloseTo(120, 12);
	});

	const unitFields: UnitFields<IRunningPaceFormData> = {
		distance: 'runningDistance',
		pace: 'pace',
	};

	// 13.1 mi × 1.609344 = 21.0824064 km; 120 / 13.1 = 9.160305343511 min/mi.
	it('works with a distance in miles and shows the pace in min/mi', () => {
		const formData = formDataToBaseUnits<IRunningPaceFormData>(
			{ solveFor: 'pace', distance: 13.1, time: 120, pace: null },
			unitFields,
			{ ...BASE_UNITS, runningDistance: 'mi', pace: 'minmi' }
		);
		const { distance, pace } = calculateRunningPace(formData);

		expect(distance).toBeCloseTo(21.0824064, 12);
		expect(pace).toBeCloseTo(5.691949852556, 12);
		expect(fromBaseUnit(pace, 'pace', 'minmi')).toBeCloseTo(9.160305343511, 12);
	});

	// Same-unit arithmetic: 8.04672 min/mi × 6.213711922373 mi = 50 min.
	it('works with a pace in min/mi and a distance in km', () => {
		const formData = formDataToBaseUnits<IRunningPaceFormData>(
			{ solveFor: 'time', distance: 10, time: null, pace: 8.04672 },
			unitFields,
			{ ...BASE_UNITS, pace: 'minmi' }
		);

		expect(calculateRunningPace(formData).time).toBeCloseTo(50, 12);
	});
});
