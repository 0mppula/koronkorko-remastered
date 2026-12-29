import { percentageKinds } from '@/constants/data';
import {
	IPercentageFormData,
	PercentageField,
	PercentageKind,
	PercentageReportProps,
} from '@/types/calculations';

export const getPercentageFields = (kind: PercentageKind): readonly PercentageField[] =>
	percentageKinds.find(({ value }) => value === kind)!.fields;

export const calculatePercentage = (formData: IPercentageFormData): PercentageReportProps => {
	const { kind } = formData;
	// A calculation that was changed and opened again can still hold the typed text.
	const getValue = (name: PercentageField['name']) => Number(formData[name] ?? NaN);

	const percentage = getValue('percentage');
	const part = getValue('part');
	const total = getValue('total');
	const from = getValue('from');
	const to = getValue('to');

	const inputs = getPercentageFields(kind).map((field) => ({
		...field,
		value: getValue(field.name),
	}));

	// Multiplied before dividing, so that 80 + 15% is exactly 92. A change is measured against the
	// size of the first number: −80 to −60 is +25%.
	switch (kind) {
		case 'percentOf':
			return { kind, inputs, result: (total * percentage) / 100, difference: null };
		case 'percentageShare':
			return { kind, inputs, result: (part * 100) / total, difference: null };
		case 'percentageChange': {
			const difference = to - from;

			return { kind, inputs, result: (difference * 100) / Math.abs(from), difference };
		}
		case 'applyChange': {
			const result = (from * (100 + percentage)) / 100;

			return { kind, inputs, result, difference: result - from };
		}
		case 'beforeChange': {
			const result = (to * 100) / (100 + percentage);

			return { kind, inputs, result, difference: to - result };
		}
	}
};
