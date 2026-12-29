import {
	descentInputOptions,
	descentSolveForOptions,
	percentageKinds,
	runningPaceSolveForOptions,
	timeSpeedDistanceSolveForOptions,
} from '@/constants/data';
import {
	descentPlanningDefaultValues,
	percentageDefaultValues,
	runningPaceDefaultValues,
	timeSpeedDistanceDefaultValues,
} from '@/constants/defaultInputs';
import {
	calculateDescentPlanning,
	calculateTimeSpeedDistance,
	calculateWeightAndBalance,
} from '@/lib/calculatorFns/aviation';
import { calculatePercentage } from '@/lib/calculatorFns/everyday';
import { calculateRunningPace } from '@/lib/calculatorFns/fitness';
import { BASE_UNITS, POUND_IN_KILOGRAMS, US_GALLON_IN_LITRES } from '@/lib/units';
import {
	createDescentPlanningFormDataSchema,
	createTimeSpeedDistanceFormDataSchema,
} from '@/schemas/aviation';
import { createPercentageFormDataSchema } from '@/schemas/everyday';
import { createRunningPaceFormDataSchema } from '@/schemas/fitness';
import { t } from '@/schemas/testHelpers';
import { describe, expect, it } from 'vitest';

// Each question is answered with the default values of the others, and the answer has to be the
// default of the field that this question hides.

describe('default values of calculators with several questions', () => {
	it.each([
		{ name: 'percentage', defaultValues: percentageDefaultValues },
		{ name: 'timeSpeedDistance', defaultValues: timeSpeedDistanceDefaultValues },
		{ name: 'descentPlanning', defaultValues: descentPlanningDefaultValues },
		{ name: 'runningPace', defaultValues: runningPaceDefaultValues },
	])('$name has a default for every field', ({ defaultValues }) => {
		expect(Object.values(defaultValues)).not.toContain(null);
	});

	it.each(percentageKinds.map(({ value }) => value))('percentage: %s', (kind) => {
		const { percentage, part, from, to } = percentageDefaultValues;
		const answers = {
			percentOf: part,
			percentageShare: percentage,
			percentageChange: percentage,
			applyChange: to,
			beforeChange: from,
		};
		const formData = createPercentageFormDataSchema(t).parse({
			...percentageDefaultValues,
			kind,
		});

		expect(calculatePercentage(formData).result).toBeCloseTo(answers[kind]!, 10);
	});

	it.each(timeSpeedDistanceSolveForOptions.map(({ value }) => value))(
		'timeSpeedDistance: %s',
		(solveFor) => {
			const formData = createTimeSpeedDistanceFormDataSchema(BASE_UNITS, t).parse({
				...timeSpeedDistanceDefaultValues,
				solveFor,
			});

			expect(formData[solveFor]).toBeNull();
			expect(calculateTimeSpeedDistance(formData)[solveFor]).toBeCloseTo(
				timeSpeedDistanceDefaultValues[solveFor]!,
				10
			);
		}
	);

	it.each(runningPaceSolveForOptions.map(({ value }) => value))('runningPace: %s', (solveFor) => {
		const formData = createRunningPaceFormDataSchema(BASE_UNITS, t).parse({
			...runningPaceDefaultValues,
			solveFor,
		});

		expect(formData[solveFor]).toBeNull();
		expect(calculateRunningPace(formData)[solveFor]).toBeCloseTo(
			runningPaceDefaultValues[solveFor]!,
			10
		);
	});

	it.each(
		descentSolveForOptions.flatMap(({ value: solveFor }) =>
			descentInputOptions.map(({ value: descentInput }) => ({ solveFor, descentInput }))
		)
	)('descentPlanning: $solveFor by $descentInput', ({ solveFor, descentInput }) => {
		const { distance, verticalSpeed, descentAngle } = calculateDescentPlanning(
			createDescentPlanningFormDataSchema(BASE_UNITS, t).parse({
				...descentPlanningDefaultValues,
				solveFor,
				descentInput,
			})
		);

		if (solveFor === 'topOfDescent' && descentInput === 'angle') {
			// The usual 3° path is a little steeper than 600 ft/min at 120 kt (2.83°):
			// 6,000 ft / tan 3° = 18.84 NM.
			expect(descentAngle).toBe(3);
			expect(distance).toBeCloseTo(18.84, 2);
		} else {
			expect(distance).toBeCloseTo(descentPlanningDefaultValues.distance!, 10);
			expect(verticalSpeed).toBeCloseTo(descentPlanningDefaultValues.verticalSpeed!, 10);
		}
	});

	// The defaults of weight and balance are in its Calculator.tsx, because the names are translated.
	it('weightAndBalance: the fuel station weighs 450 lb with either type', () => {
		const station = { name: 'Fuel', arm: 75 * 25.4 };
		const getWeight = (values: { type: 'weight' | 'fuel'; weight: number; fuel: number }) =>
			calculateWeightAndBalance({
				stations: [{ ...station, ...values }],
				fuelType: 'avgas',
				maxTakeoffWeight: null,
			}).totalWeight;
		const values = { weight: 450 * POUND_IN_KILOGRAMS, fuel: 75 * US_GALLON_IN_LITRES };

		expect(getWeight({ type: 'fuel', ...values })).toBeCloseTo(
			getWeight({ type: 'weight', ...values }),
			10
		);
	});
});
