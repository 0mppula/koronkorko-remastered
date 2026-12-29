import { describe, expect, it } from 'vitest';

import * as schemas from '@/schemas/account';
import { issueMessages, t } from './testHelpers';

const deleteAccountSchema = schemas.createDeleteAccountSchema(t);
const consentSchema = schemas.createConsentSchema(t);

describe('deleteAccountSchema', () => {
	it('accepts only the exact word', () => {
		expect(deleteAccountSchema.parse({ confirm: 'DELETE' })).toEqual({ confirm: 'DELETE' });

		for (const confirm of [undefined, null, '', 'delete', 'Delete', ' DELETE', ['DELETE']]) {
			expect(issueMessages(deleteAccountSchema.safeParse({ confirm }))).toEqual([
				'Type DELETE to confirm',
			]);
		}
	});
});

describe('consentSchema', () => {
	it('accepts only a kind that has a question', () => {
		expect(consentSchema.parse({ kind: 'body' })).toEqual({ kind: 'body' });

		for (const kind of [undefined, null, '', 'Body', 'training', ['body']]) {
			expect(issueMessages(consentSchema.safeParse({ kind }))).toEqual(['Unknown consent']);
		}
	});
});
