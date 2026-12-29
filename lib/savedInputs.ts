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
