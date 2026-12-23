import { describe, expect, it } from 'vitest';

import { isTheme, parseTheme } from '@/lib/theme';

describe('isTheme', () => {
	it.each(['light', 'dark', 'system'])('accepts %s', (value) => {
		expect(isTheme(value)).toBe(true);
	});

	it.each([undefined, null, '', 'neon', 'Dark', ' dark', 1, {}])('rejects %s', (value) => {
		expect(isTheme(value)).toBe(false);
	});
});

describe('parseTheme', () => {
	it.each(['light', 'dark', 'system'] as const)('returns %s unchanged', (value) => {
		expect(parseTheme(value)).toBe(value);
	});

	// useTheme returns undefined on the server.
	it.each([undefined, null, '', 'neon', 'Dark'])('falls back to system for %s', (value) => {
		expect(parseTheme(value)).toBe('system');
	});
});
