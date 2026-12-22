import type { Locale } from '@/constants/data';
import type enCommon from '@/messages/en/common.json';

export type Messages = {
	common: typeof enCommon;
};

export const loadMessages = async (locale: Locale): Promise<Messages> => ({
	common: (await import(`../messages/${locale}/common.json`)).default,
});
