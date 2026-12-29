import { CalculationsApiUrl } from '@/constants/api';
import { FREE_PLAN_CALCULATION_LIMIT } from '@/constants/data';
import { IHasFormData, IHasId, IHasName } from '@/types/calculations';
import axios from 'axios';
import { getSession } from 'next-auth/react';

export interface ISaveCalculationParam<TFormData> {
	apiUrl: CalculationsApiUrl;
	name: string;
	formData: TFormData;
	// Translated by the caller; lib code doesn't call next-intl.
	limitMessage: string;
}

export interface IDeleteCalculationParam {
	apiUrl: CalculationsApiUrl;
	id: string;
}

export interface IRenameCalculationParam<TCalculation extends IHasId & IHasName> {
	apiUrl: CalculationsApiUrl;
	updatedCalculation: TCalculation;
}

export interface IUpdateCalculationParam<TFormData, TCalculation extends IHasFormData<TFormData>> {
	apiUrl: CalculationsApiUrl;
	updatedCalculation: TCalculation;
}

export const checkCalculationLimit = async (
	apiUrl: CalculationsApiUrl,
	limitMessage: string,
	limit = FREE_PLAN_CALCULATION_LIMIT
) => {
	const session = await getSession();

	if (session?.user.plan === 'free') {
		const calcCount = ((await getCalculations(apiUrl)) || []).length;

		if (calcCount >= limit) {
			throw new Error(limitMessage);
		}
	}
};

export const saveCalculation = async <TFormData>({
	apiUrl,
	name,
	formData,
	limitMessage,
}: ISaveCalculationParam<TFormData>) => {
	await checkCalculationLimit(apiUrl, limitMessage);

	const response = await axios.post(`${apiUrl}`, { name, formData });

	const data = await response.data;

	return data;
};

export const getCalculations = async (apiUrl: CalculationsApiUrl) => {
	const response = await axios.get(`${apiUrl}`);

	const data = await response.data;

	return data;
};

export const deleteCalculation = async ({ apiUrl, id }: IDeleteCalculationParam) => {
	const response = await axios.delete(`${apiUrl}/${id}`);

	const data = await response.data;

	return data;
};

export const renameCalculation = async <TCalculation extends IHasId & IHasName>({
	apiUrl,
	updatedCalculation,
}: IRenameCalculationParam<TCalculation>) => {
	const response = await axios.put(`${apiUrl}/${updatedCalculation.id}`, {
		name: updatedCalculation.name,
	});

	const data = await response.data;

	return data;
};

export const updateCalculation = async <TFormData, TCalculation extends IHasFormData<TFormData>>({
	apiUrl,
	updatedCalculation,
}: IUpdateCalculationParam<TFormData, TCalculation>) => {
	const response = await axios.put(`${apiUrl}/${updatedCalculation.id}`, {
		formData: updatedCalculation.formData,
	});

	const data = await response.data;

	return data;
};
