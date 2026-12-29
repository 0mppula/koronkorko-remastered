import { type Locale } from '@/constants/data';
import { usePathname, useRouter } from '@/i18n/navigation';
import { setLocaleCookie } from '@/lib/locale';
import { useLocale } from 'next-intl';
import { useCallback } from 'react';

const useLanguage = () => {
	const locale = useLocale();
	const router = useRouter();
	const pathname = usePathname();

	// The cookie remembers the choice, for addresses without a language. What a page shows depends
	// only on its address, so the same page opens in the new language.
	const setLocale = useCallback(
		(newLocale: Locale) => {
			setLocaleCookie(newLocale);

			if (newLocale === locale) return;

			const { search, hash } = window.location;
			router.replace(`${pathname}${search}${hash}`, { locale: newLocale });
		},
		[locale, pathname, router]
	);

	return { locale, setLocale };
};

export default useLanguage;
