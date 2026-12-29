import { DELETE_ACCOUNT_WORD } from '@/constants/account';
import { ACCOUNT_API_URL, CONSENTS_API_URL } from '@/constants/api';
import { CONSENT_REQUIRED_CODE, consentKinds, type ConsentKind } from '@/constants/consent';
import type { AccountSummary } from '@/types/account';
import axios, { isAxiosError } from 'axios';

export const getAccount = async (): Promise<AccountSummary> => {
	const response = await axios.get(ACCOUNT_API_URL);

	return response.data;
};

export const deleteAccount = async () => {
	await axios.delete(ACCOUNT_API_URL, { data: { confirm: DELETE_ACCOUNT_WORD } });
};

export const giveConsent = async (kind: ConsentKind) => {
	await axios.post(CONSENTS_API_URL, { kind });
};

export const withdrawConsent = async (kind: ConsentKind) => {
	await axios.delete(CONSENTS_API_URL, { data: { kind } });
};

// The consent that is missing when saving was refused for that reason, otherwise undefined.
export const getMissingConsent = (error: unknown): ConsentKind | undefined => {
	if (!isAxiosError(error) || error.response?.status !== 403) return undefined;

	const { code, kind } = Object(error.response.data);

	return code === CONSENT_REQUIRED_CODE
		? consentKinds.find((consentKind) => consentKind === kind)
		: undefined;
};
