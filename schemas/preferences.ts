import { currencies, locales, themes } from '@/constants/data';
import { getUnitOptions, UnitPreferences, UnitQuantity, UnitValue } from '@/lib/units';
import { z } from 'zod';
import { ValidationTranslator } from './shared';

const unitValueSchema = <Q extends UnitQuantity>(t: ValidationTranslator, quantity: Q) => {
	const values = getUnitOptions(quantity).map((o) => o.value);
	const key: UnitQuantity = quantity;

	return z.enum(values as unknown as [UnitValue<Q>, ...UnitValue<Q>[]], {
		errorMap: () => ({ message: t(`preferences.invalidUnit.${key}`) }),
	});
};

export const createUnitPreferencesSchema = (t: ValidationTranslator) =>
	z.object(
		{
			speed: unitValueSchema(t, 'speed'),
			altitude: unitValueSchema(t, 'altitude'),
			temperature: unitValueSchema(t, 'temperature'),
			pressure: unitValueSchema(t, 'pressure'),
			fuel: unitValueSchema(t, 'fuel'),
			distance: unitValueSchema(t, 'distance'),
			verticalSpeed: unitValueSchema(t, 'verticalSpeed'),
			weight: unitValueSchema(t, 'weight'),
			arm: unitValueSchema(t, 'arm'),
			runningDistance: unitValueSchema(t, 'runningDistance'),
			pace: unitValueSchema(t, 'pace'),
		},
		{ required_error: t('preferences.unitsRequired') }
	) satisfies z.ZodType<UnitPreferences>;

type CurrencyValue = (typeof currencies)[number]['value'];

export const createUserPreferencesSchema = (t: ValidationTranslator) =>
	z.object({
		theme: z.enum(themes, { errorMap: () => ({ message: t('preferences.invalidTheme') }) }),
		currency: z.enum(currencies.map((c) => c.value) as [CurrencyValue, ...CurrencyValue[]], {
			errorMap: () => ({ message: t('preferences.invalidCurrency') }),
		}),
		locale: z.enum(locales, {
			errorMap: () => ({ message: t('preferences.invalidLanguage') }),
		}),
		units: createUnitPreferencesSchema(t),
	});
