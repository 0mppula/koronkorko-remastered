import { type Locale } from '@/constants/data';
import { setLocaleCookie } from '@/lib/locale';
import { useLocale } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useCallback } from 'react';

const useLanguage = () => {
	const locale = useLocale();
	const router = useRouter();

	// The cookie is the only stored copy for guests; refresh re-renders server components with it.
	const setLocale = useCallback(
		(newLocale: Locale) => {
			setLocaleCookie(newLocale);
			router.refresh();
		},
		[router]
	);

	return { locale, setLocale };
};

export default useLanguage;
