import { IPreferencesFormData } from '@/types/calculations';

export type PreferencesTab = 'general' | 'units';

// The tab of the first error: General fields come before the units in the schema.
export const getPreferencesTab = (
	errors: Partial<Record<keyof IPreferencesFormData, unknown>>
): PreferencesTab => {
	if (errors.theme || errors.locale || errors.currency) return 'general';

	return errors.units ? 'units' : 'general';
};
