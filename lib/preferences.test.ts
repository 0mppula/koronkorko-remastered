import { describe, expect, it } from 'vitest';

import { getPreferencesTab } from '@/lib/preferences';

const error = { type: 'invalid_enum_value', message: 'Invalid' };

describe('getPreferencesTab', () => {
	it('returns general for a theme error', () => {
		expect(getPreferencesTab({ theme: error })).toBe('general');
	});

	it('returns general for a language error', () => {
		expect(getPreferencesTab({ locale: error })).toBe('general');
	});

	it('returns general for a currency error', () => {
		expect(getPreferencesTab({ currency: error })).toBe('general');
	});

	it('returns units for a unit error', () => {
		expect(getPreferencesTab({ units: { speed: error } })).toBe('units');
	});

	it('returns general when both tabs have errors', () => {
		expect(getPreferencesTab({ units: { speed: error }, currency: error })).toBe('general');
	});

	it('returns general without errors', () => {
		expect(getPreferencesTab({})).toBe('general');
	});
});
