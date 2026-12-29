import { createTranslator } from 'next-intl';
import { expect, it } from 'vitest';
import { z } from 'zod';

import type { Messages } from '@/i18n/messages';
import enValidation from '@/messages/en/validation.json';

// The tests check the English messages; the schemas are built as the client and API build them.
export const t = createTranslator({
	locale: 'en',
	messages: { validation: enValidation } as Messages,
	namespace: 'validation',
});

export const issueFields = (result: z.SafeParseReturnType<unknown, unknown>) =>
	result.success ? [] : result.error.issues.map((issue) => issue.path[0]);

export const issueMessages = (result: z.SafeParseReturnType<unknown, unknown>) =>
	result.success ? [] : result.error.issues.map((issue) => issue.message);

export const itRejectsMissingFields = (schema: z.ZodTypeAny, base: Record<string, unknown>) => {
	it.each(Object.keys(base))('rejects a missing %s', (field) => {
		const input = { ...base };
		delete input[field];

		const result = schema.safeParse(input);

		expect(result.success).toBe(false);
		expect(issueFields(result)).toContain(field);
	});
};

export const itRejectsNegativeFields = (
	schema: z.ZodTypeAny,
	base: Record<string, unknown>,
	fields: string[]
) => {
	it.each(fields)('rejects a negative %s', (field) => {
		const result = schema.safeParse({ ...base, [field]: -1 });

		expect(result.success).toBe(false);
		expect(issueFields(result)).toContain(field);
	});
};
