import { isEmptyValue } from '@/schemas/shared';

// Saved values for the form. An input that was left empty isn't stored: it opens as null, which is
// empty, and never as its default, which would change the result. The keys get the order of
// defaultValues, so that saved and entered values can be compared as text.
export const withMissingInputs = <TFormData extends object>(
	formData: TFormData,
	defaultValues: TFormData
): TFormData => {
	const saved = formData as Record<string, unknown>;
	const fields = Object.keys({ ...defaultValues, ...saved });

	return Object.fromEntries(fields.map((field) => [field, saved[field] ?? null])) as TFormData;
};

// The defaults of those fields that are empty. A saved calculation holds only the fields of its own
// question, so another question shows fields that it has no values for.
export const getMissingDefaults = <TFormData extends object>(
	formData: TFormData,
	fields: readonly (keyof TFormData)[],
	defaultValues: TFormData
): Partial<TFormData> =>
	Object.fromEntries(
		fields
			.filter((field) => isEmptyValue(formData[field]))
			.map((field) => [field, defaultValues[field]])
	) as Partial<TFormData>;
