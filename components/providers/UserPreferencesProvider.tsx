'use client';

import { USER_QUERY_KEY } from '@/constants/api';
import { currencies, themes } from '@/constants/data';
import useCurrencyStore from '@/hooks/useCurrency';
import useLanguage from '@/hooks/useLanguage';
import useLoadingStore from '@/hooks/useLoadingStore';
import useUnitsStore from '@/hooks/useUnits';
import { isLocale } from '@/lib/locale';
import { getUser, updateUserPreferences } from '@/lib/queryFns/auth';
import { withDefaultUnitPreferences } from '@/lib/units';
import { User } from '@prisma/client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import { PropsWithChildren, useEffect } from 'react';
import { toast } from 'sonner';
import LargeSpinner from '../Spinners/LargeSpinner';

const isValidTheme = (value?: string | null): value is (typeof themes)[number] =>
	themes.some((t) => t === value);

const isValidCurrency = (value?: string | null): value is (typeof currencies)[number]['value'] =>
	currencies.some((c) => c.value === value);

const UserPreferencesProvider = ({ children }: PropsWithChildren) => {
	const { theme, setTheme } = useTheme();
	const { status: sessionStatus } = useSession();
	const { currency, setCurrency } = useCurrencyStore();
	const { units, setUnits } = useUnitsStore();
	const { locale, setLocale } = useLanguage();
	const { isGlobalLoading, setIsGlobalLoading } = useLoadingStore();
	const queryClient = useQueryClient();
	const t = useTranslations('common');

	const { data, isLoading, isFetching } = useQuery<User | null>({
		queryKey: [USER_QUERY_KEY, { sessionStatus }],
		queryFn: () => getUser(sessionStatus),
		enabled: sessionStatus === 'authenticated',
		refetchOnWindowFocus: false,
	});

	const { mutate } = useMutation({
		mutationFn: updateUserPreferences,
		onMutate: () => {
			setIsGlobalLoading(true);
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: [USER_QUERY_KEY] });
		},
		onError: () => {
			toast.error(t('fetchUserError'));
		},
		onSettled: () => {
			setIsGlobalLoading(false);
		},
	});

	// Fill in missing preferences, keeping valid stored values and falling back to local ones.
	useEffect(() => {
		const storedTheme = data?.preferences?.theme;
		const storedCurrency = data?.preferences?.currency;
		const storedLocale = data?.preferences?.locale;

		// A missing locale alone doesn't trigger a write; the next preference save adds it.
		if (storedCurrency && storedTheme && data?.preferences?.units) return;

		mutate({
			sessionStatus,
			theme: isValidTheme(storedTheme) ? storedTheme : theme || 'system',
			currency: isValidCurrency(storedCurrency) ? storedCurrency : currency,
			locale: isLocale(storedLocale) ? storedLocale : locale,
			units,
		});
	}, [data?.preferences]);

	// Override the local preferences with the user's valid stored preferences.
	useEffect(() => {
		const storedTheme = data?.preferences?.theme;
		const storedCurrency = data?.preferences?.currency;
		const storedLocale = data?.preferences?.locale;

		if (isValidTheme(storedTheme)) {
			setTheme(storedTheme);
		}

		if (isValidCurrency(storedCurrency)) {
			setCurrency(storedCurrency);
		}

		if (isLocale(storedLocale) && storedLocale !== locale) {
			setLocale(storedLocale);
		}

		if (data?.preferences?.units) {
			setUnits(withDefaultUnitPreferences(data.preferences.units));
		}
	}, [data?.preferences]);

	return (
		<>
			{(isLoading || isFetching || sessionStatus === 'loading' || isGlobalLoading) && (
				<LargeSpinner />
			)}

			{children}
		</>
	);
};

export default UserPreferencesProvider;
