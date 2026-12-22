import type { Locale } from '@/constants/data';
import type { Messages } from '@/i18n/messages';

declare module 'next-intl' {
	interface AppConfig {
		Locale: Locale;
		Messages: Messages;
	}
}
