import type { Messages } from '@/i18n/messages';
import {
	formatUnitValue,
	fromBaseUnit,
	getUnitFractionDigits,
	toBaseUnit,
	UNIT_LIMIT_TOLERANCE,
	UnitContext,
	UnitQuantity,
} from '@/lib/units';
import type { createTranslator } from 'next-intl';
import { z } from 'zod';

// The same type as useTranslations('validation') returns.
export type ValidationTranslator = ReturnType<typeof createTranslator<Messages, 'validation'>>;

export const createCalculationNameStringSchema = (t: ValidationTranslator) => {
	const field = t('calculationName.fields.name');

	return z
		.string({
			required_error: t('generic.required', { field }),
			invalid_type_error: t('generic.notString', { field }),
		})
		.trim()
		.min(1, {
			message: t('calculationName.empty'),
		})
		.max(30, {
			message: t('generic.tooLong', { field, max: '30' }),
		});
};

export const createCalculationNameFormDataSchema = (t: ValidationTranslator) =>
	z.object({
		name: createCalculationNameStringSchema(t),
	});

// field is the translated field name, inserted into the generic messages.
export const numberFieldSchema = (t: ValidationTranslator, field: string) => {
	return z.coerce
		.number({
			required_error: t('generic.required', { field }),
			invalid_type_error: t('generic.notNumber', { field }),
		})
		.finite({
			message: t('generic.notFinite', { field }),
		});
};

export const positiveNumberFieldSchema = (t: ValidationTranslator, field: string) => {
	return numberFieldSchema(t, field).min(0, {
		message: t('generic.negative', { field }),
	});
};

export const positiveIntegerFieldSchema = (t: ValidationTranslator, field: string) => {
	return z.coerce
		.number({
			required_error: t('generic.required', { field }),
			invalid_type_error: t('generic.notNumber', { field }),
		})
		.int({
			message: t('generic.wholeNumber', { field }),
		})
		.min(0, {
			message: t('generic.negative', { field }),
		});
};

export const greaterThanZeroNumberFieldSchema = (t: ValidationTranslator, field: string) => {
	return numberFieldSchema(t, field).gt(0, {
		message: t('generic.greaterThan', { field, limit: '0' }),
	});
};

export const positiveNumberFieldSchemaWithMax = (
	t: ValidationTranslator,
	field: string,
	max: number
) => {
	return positiveNumberFieldSchema(t, field).max(max, {
		message: t('generic.max', { field, limit: String(max) }),
	});
};

// Limits are in base units and checked in base units, so the form and the API agree.
export const createUnitLimits = (
	quantity: UnitQuantity,
	unit: string,
	{ context, symbolSuffix = '' }: { context?: UnitContext; symbolSuffix?: string } = {}
) => {
	const digits = getUnitFractionDigits(quantity, unit);
	const step = 10 ** -digits;

	// Relative, so values stripped of float noise on import (12 significant digits) still pass.
	const tolerance = (limit: number) => UNIT_LIMIT_TOLERANCE * Math.max(1, Math.abs(limit));
	const toBase = (value: number) => toBaseUnit(value, quantity, unit, context);
	const isAtLeast = (limit: number) => (value: number) =>
		toBase(value) >= limit - tolerance(limit);
	const isAtMost = (limit: number) => (value: number) =>
		toBase(value) <= limit + tolerance(limit);
	const round = (value: number) => Number(value.toFixed(digits)) || 0;

	// Shown limits are rounded inwards, so every value up to the shown limit passes.
	const formatShownLimit = (
		limit: number,
		isWithinLimit: (value: number) => boolean,
		inward: number
	) => {
		const nearest = round(fromBaseUnit(limit, quantity, unit, context));
		const shown = isWithinLimit(nearest) ? nearest : round(nearest + inward);

		return `${formatUnitValue(shown, quantity, unit)}${symbolSuffix}`;
	};

	return {
		toBase,
		tolerance,
		isAtLeast,
		isAtMost,
		formatShownMin: (min: number) => formatShownLimit(min, isAtLeast(min), step),
		formatShownMax: (max: number) => formatShownLimit(max, isAtMost(max), -step),
	};
};

export const unitNumberFieldSchema = (
	t: ValidationTranslator,
	field: string,
	quantity: UnitQuantity,
	unit: string,
	limits: { min?: number; max?: number; minExclusive?: boolean }
) => {
	const { min, max, minExclusive } = limits;
	const { toBase, tolerance, isAtLeast, isAtMost, formatShownMin, formatShownMax } =
		createUnitLimits(quantity, unit);

	let schema: z.ZodType<number, z.ZodTypeDef, number> = numberFieldSchema(t, field);

	if (min !== undefined) {
		const limit = formatShownMin(min);

		schema = minExclusive
			? schema.refine((value) => toBase(value) > min + tolerance(min), {
					message: t('generic.greaterThan', { field, limit }),
				})
			: schema.refine(isAtLeast(min), {
					message: t('generic.min', { field, limit }),
				});
	}

	if (max !== undefined) {
		schema = schema.refine(isAtMost(max), {
			message: t('generic.max', { field, limit: formatShownMax(max) }),
		});
	}

	return schema;
};

export const isEmptyValue = (value: unknown) =>
	value === '' || value === null || value === undefined;

export const emptyToUndefined = (value: unknown) =>
	value === '' || value === null ? undefined : value;
