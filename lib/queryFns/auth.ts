import { type Locale, type Theme } from '@/constants/data';
import { UnitPreferences } from '@/lib/units';
import { Subscription, User } from '@prisma/client';
import axios from 'axios';

const API_URL = '/api/auth';

export type UserSubscription = Pick<Subscription, 'plan' | 'period'>;

export const getUser = async (
	sessionStatus: 'loading' | 'authenticated' | 'unauthenticated'
): Promise<User | null> => {
	if (sessionStatus !== 'authenticated') {
		return null;
	}

	const response = await axios.get(API_URL, {
		headers: {
			'Cache-Control': 'no-cache',
			Pragma: 'no-cache',
			Expires: '0',
		},
	});
	const data = await response.data;

	return data.data;
};

export const getSubscription = async (
	sessionStatus: 'loading' | 'authenticated' | 'unauthenticated'
): Promise<UserSubscription | null> => {
	if (sessionStatus !== 'authenticated') {
		return null;
	}

	const response = await axios.get(`${API_URL}/subscription`, {
		headers: {
			'Cache-Control': 'no-cache',
			Pragma: 'no-cache',
			Expires: '0',
		},
	});
	const data = await response.data;

	return data.data;
};

export const updateUserPreferences = async (variables: {
	sessionStatus: 'loading' | 'authenticated' | 'unauthenticated';
	theme: Theme;
	currency: string;
	locale: Locale;
	units: UnitPreferences;
}) => {
	if (variables.sessionStatus !== 'authenticated') {
		return null;
	}

	const response = await axios.put(
		`${API_URL}/preferences`,
		{
			theme: variables.theme,
			currency: variables.currency,
			locale: variables.locale,
			units: variables.units,
		},
		{
			headers: {
				'Cache-Control': 'no-cache',
				Pragma: 'no-cache',
				Expires: '0',
			},
		}
	);
	const data = await response.data;

	return data.data;
};
