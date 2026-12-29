import { percentageKinds } from '@/constants/data';
import { calculatePercentage, getPercentageFields } from '@/lib/calculatorFns/everyday';
import { UNIT_LIMIT_TOLERANCE } from '@/lib/units';
import { formatNumber, formatPercentage } from '@/lib/utils';
import type { PercentageKind } from '@/types/calculations';
import { z } from 'zod';
import { isEmptyValue, numberFieldSchema, ValidationTranslator } from './shared';

const PERCENTAGE_LIMITS = { number: 1e12, percentage: 1e6 } as const;
// With a tolerance, so that rounding noise doesn't reject a result of exactly 10^15.
const MAX_PERCENTAGE_RESULT = 1e15 * (1 + UNIT_LIMIT_TOLERANCE);

export const createPercentageFormDataSchema = (t: ValidationTranslator) => {
	const kinds = percentageKinds.map((kind) => kind.value) as [
		PercentageKind,
		...PercentageKind[],
	];

	const createFieldSchema = (field: string, isPercentage: boolean) => {
		const limit = isPercentage ? PERCENTAGE_LIMITS.percentage : PERCENTAGE_LIMITS.number;
		const formatLimit = (value: number) =>
			isPercentage ? formatPercentage(value, 0) : formatNumber(value);

		return numberFieldSchema(t, field)
			.min(-limit, { message: t('generic.min', { field, limit: formatLimit(-limit) }) })
			.max(limit, { message: t('generic.max', { field, limit: formatLimit(limit) }) });
	};

	// The values that a question has no answer for.
	const getUnanswerableMessage = (kind: PercentageKind, field: string, value: number) => {
		if (kind === 'percentageShare' && field === 'total' && value === 0) {
			return t('percentage.shareOfZero');
		}

		if (kind === 'percentageChange' && field === 'from' && value === 0) {
			return t('percentage.changeFromZero');
		}

		if (kind === 'beforeChange' && field === 'percentage' && value === -100) {
			return t('percentage.nothingLeft');
		}

		return null;
	};

	return (
		z
			.object({
				kind: z.enum(kinds, {
					errorMap: () => ({ message: t('percentage.invalidKind') }),
				}),
				// Checked below, only when shown: hidden fields may hold any form value.
				percentage: z.unknown(),
				part: z.unknown(),
				total: z.unknown(),
				from: z.unknown(),
				to: z.unknown(),
			})
			.superRefine((data, ctx) => {
				const { kind } = data;

				// Zod runs this even when kind failed its own check.
				if (!kinds.includes(kind)) return;

				const fields = getPercentageFields(kind);
				const values = { percentage: null, part: null, total: null, from: null, to: null };
				let isValid = true;

				const addIssue = (path: string, message: string) => {
					isValid = false;
					ctx.addIssue({ code: z.ZodIssueCode.custom, path: [path], message });
				};

				for (const { name, label } of fields) {
					const field = t(`percentage.fields.${label}`);
					const value = data[name];

					if (isEmptyValue(value)) {
						addIssue(name, t('generic.required', { field }));
						continue;
					}

					const result = createFieldSchema(field, name === 'percentage').safeParse(value);

					if (!result.success) {
						addIssue(name, result.error.issues[0].message);
						continue;
					}

					const message = getUnanswerableMessage(kind, name, result.data);

					if (message) addIssue(name, message);

					Object.assign(values, { [name]: result.data });
				}

				if (!isValid) return;

				const { result } = calculatePercentage({ kind, ...values });

				if (Math.abs(result) > MAX_PERCENTAGE_RESULT) {
					addIssue(fields[1].name, t('percentage.resultTooLarge'));
				}
			})
			// Saved calculations store the fields of the other questions as null.
			.transform(({ kind, ...values }) => {
				const shownNames = getPercentageFields(kind).map(({ name }) => name);
				const toNumber = (name: keyof typeof values) =>
					shownNames.includes(name) ? Number(values[name]) : null;

				return {
					kind,
					percentage: toNumber('percentage'),
					part: toNumber('part'),
					total: toNumber('total'),
					from: toNumber('from'),
					to: toNumber('to'),
				};
			})
	);
};
