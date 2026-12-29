import { DELETE_ACCOUNT_WORD } from '@/constants/account';
import { consentKinds } from '@/constants/consent';
import { z } from 'zod';
import { ValidationTranslator } from './shared';

export const createDeleteAccountSchema = (t: ValidationTranslator) =>
	z.object({
		confirm: z.literal(DELETE_ACCOUNT_WORD, {
			errorMap: () => ({
				message: t('account.invalidConfirmation', { word: DELETE_ACCOUNT_WORD }),
			}),
		}),
	});

export const createConsentSchema = (t: ValidationTranslator) =>
	z.object({
		kind: z.enum(consentKinds, { errorMap: () => ({ message: t('account.invalidConsent') }) }),
	});
