'use client';

import CurrencyIcon from '@/components/CurrencyIcon';
import FormGroup from '@/components/Form/FormGroup';
import { Button } from '@/components/ui/button';
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from '@/components/ui/dialog';
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@/components/ui/form';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { USER_QUERY_KEY } from '@/constants/api';
import { currencies, localeNames, locales, themes } from '@/constants/data';
import useCurrencyStore from '@/hooks/useCurrency';
import useLanguage from '@/hooks/useLanguage';
import useLoadingStore from '@/hooks/useLoadingStore';
import useUnitsStore from '@/hooks/useUnits';
import { getLocaleCookie } from '@/lib/locale';
import { getPreferencesTab, PreferencesTab } from '@/lib/preferences';
import { updateUserPreferences } from '@/lib/queryFns/auth';
import { parseTheme } from '@/lib/theme';
import { getUnitOptions, unitQuantities } from '@/lib/units';
import { createUserPreferencesSchema } from '@/schemas/preferences';
import { IPreferencesFormData } from '@/types/calculations';
import { zodResolver } from '@hookform/resolvers/zod';
import { useIsFetching, useMutation, useQueryClient } from '@tanstack/react-query';
import { Laptop, Moon, SlidersHorizontal, Sun } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

const themeOptions = {
	light: { Icon: Sun, label: 'themeLight' },
	dark: { Icon: Moon, label: 'themeDark' },
	system: { Icon: Laptop, label: 'themeSystem' },
} as const;

const PreferencesModal = () => {
	const [isOpen, setIsOpen] = useState(false);
	const [tab, setTab] = useState<PreferencesTab>('general');
	const { units, setUnits } = useUnitsStore();
	const { currency, setCurrency } = useCurrencyStore();
	const { locale, setLocale } = useLanguage();
	const t = useTranslations('preferences');
	const tNav = useTranslations('nav');
	const tCommon = useTranslations('common');
	const tUnits = useTranslations('units');
	const tValidation = useTranslations('validation');
	type UnitOptionKey = Parameters<typeof tUnits>[0];
	const queryClient = useQueryClient();
	const { status: sessionStatus } = useSession();
	const { theme: themeChoice, setTheme } = useTheme();
	const theme = parseTheme(themeChoice);
	const { setIsGlobalLoading } = useLoadingStore();
	const isUserLoading = useIsFetching({ queryKey: [USER_QUERY_KEY] }) > 0;

	const schema = useMemo(() => createUserPreferencesSchema(tValidation), [tValidation]);

	const form = useForm<IPreferencesFormData>({
		resolver: zodResolver(schema),
		defaultValues: { theme, locale, currency, units },
	});

	const { mutate } = useMutation({
		mutationFn: updateUserPreferences,
		onMutate: () => {
			setIsGlobalLoading(true);
		},
		onSuccess: (user) => {
			queryClient.setQueryData([USER_QUERY_KEY, { sessionStatus }], user);
		},
		onError: () => {
			toast.error(t('saveError'));
		},
		onSettled: () => {
			setIsGlobalLoading(false);
		},
	});

	const handleOpenChange = (open: boolean) => {
		if (open) {
			form.reset({ theme, locale, currency, units });
			setTab('general');
		}

		setIsOpen(open);
	};

	const onSubmit = (values: IPreferencesFormData) => {
		setIsOpen(false);

		const themeChanged = values.theme !== theme;
		// Also when only the choice is new: a visitor who came by a link keeps its language.
		const localeChanged = values.locale !== locale || values.locale !== getLocaleCookie();
		const currencyChanged = values.currency !== currency;
		const unitsChanged = unitQuantities.some(
			({ value: quantity }) => values.units[quantity] !== units[quantity]
		);

		if (!themeChanged && !localeChanged && !currencyChanged && !unitsChanged) return;

		if (themeChanged) setTheme(values.theme);

		if (currencyChanged) setCurrency(values.currency);

		// A new units object reruns the unit conversion in open calculators.
		if (unitsChanged) setUnits(values.units);

		if (sessionStatus !== 'authenticated') {
			setLocale(values.locale);
			return;
		}

		mutate(
			{
				sessionStatus,
				theme: values.theme,
				currency: values.currency,
				locale: values.locale,
				units: values.units,
			},
			// Only now, because the page starts again in the new language. Before the preferences
			// are saved it would load the old ones, and it would lose the message of an error.
			{ onSuccess: () => setLocale(values.locale) }
		);
	};

	return (
		<Dialog open={isOpen} onOpenChange={handleOpenChange}>
			<DialogTrigger asChild>
				{/* Saving before the stored preferences arrive would overwrite them with local ones. */}
				<Button
					variant="ghost"
					size="icon"
					disabled={sessionStatus === 'loading' || isUserLoading}
				>
					<SlidersHorizontal className="h-[1.25rem] w-[1.25rem]" aria-hidden />

					<span className="sr-only">{tNav('setPreferences')}</span>
				</Button>
			</DialogTrigger>

			{/* Pinned to the top so switching tabs only grows or shrinks it downwards. */}
			<DialogContent className="top-[5vh] translate-y-0 max-h-[90vh] overflow-y-auto data-[state=open]:!slide-in-from-top-0 data-[state=closed]:!slide-out-to-top-0">
				<DialogHeader>
					<DialogTitle>{t('title')}</DialogTitle>
				</DialogHeader>

				<Tabs
					onValueChange={(value) => setTab(value as PreferencesTab)}
					value={tab}
					className="w-full"
				>
					<TabsList className="w-full h-11">
						<TabsTrigger value="general" className="w-full">
							{t('general')}
						</TabsTrigger>

						<TabsTrigger value="units" className="w-full">
							{t('units')}
						</TabsTrigger>
					</TabsList>
				</Tabs>

				<Form {...form}>
					<form
						onSubmit={form.handleSubmit(onSubmit, (errors) =>
							setTab(getPreferencesTab(errors))
						)}
						className="space-y-4"
					>
						{tab === 'general' ? (
							<>
								<FormGroup>
									<FormField
										control={form.control}
										name="locale"
										render={({ field }) => (
											<FormItem className="w-full">
												<FormLabel>{t('language')}</FormLabel>

												<Select
													onValueChange={field.onChange}
													value={field.value}
												>
													<FormControl>
														{/* Buttons center text; a truncated value would sit centered. */}
														<SelectTrigger className="text-start">
															<SelectValue
																placeholder={t('selectLanguage')}
															/>
														</SelectTrigger>
													</FormControl>

													<SelectContent>
														{locales.map((l) => (
															<SelectItem key={l} value={l}>
																{localeNames[l]}
															</SelectItem>
														))}
													</SelectContent>
												</Select>

												<FormMessage />
											</FormItem>
										)}
									/>

									<FormField
										control={form.control}
										name="theme"
										render={({ field }) => (
											<FormItem className="w-full">
												<FormLabel>{t('theme')}</FormLabel>

												<Select
													onValueChange={field.onChange}
													value={field.value}
												>
													<FormControl>
														{/* Buttons center text; a truncated value would sit centered. */}
														<SelectTrigger className="text-start">
															<SelectValue
																placeholder={t('selectTheme')}
															/>
														</SelectTrigger>
													</FormControl>

													<SelectContent>
														{themes.map((value) => {
															const { Icon, label } =
																themeOptions[value];

															return (
																<SelectItem
																	key={value}
																	value={value}
																>
																	{/* Tailwind makes SVGs blocks; keeps the icon and label on one line. */}
																	<span className="flex items-center">
																		<Icon
																			className="me-2 h-4 w-4"
																			aria-hidden
																		/>

																		<span>{tNav(label)}</span>
																	</span>
																</SelectItem>
															);
														})}
													</SelectContent>
												</Select>

												<FormMessage />
											</FormItem>
										)}
									/>
								</FormGroup>

								<FormGroup>
									<FormField
										control={form.control}
										name="currency"
										render={({ field }) => (
											<FormItem className="w-full">
												<FormLabel>{t('currency')}</FormLabel>

												<Select
													onValueChange={field.onChange}
													value={field.value}
												>
													<FormControl>
														{/* Buttons center text; a truncated value would sit centered. */}
														<SelectTrigger className="text-start">
															<SelectValue
																placeholder={t('selectCurrency')}
															/>
														</SelectTrigger>
													</FormControl>

													<SelectContent>
														{currencies.map((c) => (
															<SelectItem
																key={c.value}
																value={c.value}
															>
																{/* Tailwind makes SVGs blocks; keeps the icon and code on one line. */}
																<span className="flex items-center">
																	<CurrencyIcon
																		className="me-2"
																		currency={c.value}
																	/>

																	<span>
																		{c.value.toUpperCase()}
																	</span>
																</span>
															</SelectItem>
														))}
													</SelectContent>
												</Select>

												<FormMessage />
											</FormItem>
										)}
									/>
								</FormGroup>
							</>
						) : (
							unitQuantities
								.filter((_, index) => index % 2 === 0)
								.map((firstQuantity, pairIndex) => (
									<FormGroup key={firstQuantity.value}>
										{unitQuantities
											.slice(pairIndex * 2, pairIndex * 2 + 2)
											.map((quantity) => (
												<FormField
													key={quantity.value}
													control={form.control}
													name={`units.${quantity.value}`}
													render={({ field }) => (
														<FormItem className="w-full">
															<FormLabel>
																{tUnits(
																	`quantities.${quantity.value}`
																)}
															</FormLabel>

															<Select
																onValueChange={field.onChange}
																value={field.value}
															>
																<FormControl>
																	{/* Buttons center text; a truncated value would sit centered. */}
																	<SelectTrigger className="text-start">
																		<SelectValue
																			placeholder={t(
																				'selectUnit'
																			)}
																		/>
																	</SelectTrigger>
																</FormControl>

																<SelectContent>
																	{getUnitOptions(
																		quantity.value
																	).map((option) => (
																		<SelectItem
																			key={`${quantity.value}-${option.value}`}
																			value={option.value}
																		>
																			{tUnits(
																				// Every option has a message; checked in lib/units.test.ts.
																				`options.${quantity.value}.${option.value}` as UnitOptionKey,
																				{
																					symbol: option.symbol,
																				}
																			)}
																		</SelectItem>
																	))}
																</SelectContent>
															</Select>

															<FormMessage />
														</FormItem>
													)}
												/>
											))}
									</FormGroup>
								))
						)}

						<Button type="submit" className="w-full">
							{tCommon('save')}
						</Button>
					</form>
				</Form>
			</DialogContent>
		</Dialog>
	);
};

export default PreferencesModal;
