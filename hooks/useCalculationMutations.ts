import { CalculationsCollection, SAVE_CALCULATION_MUTATION_KEY } from '@/constants/api';
import { getMissingConsent } from '@/lib/queryFns/account';
import {
	IDeleteCalculationParam,
	IRenameCalculationParam,
	ISaveCalculationParam,
	IUpdateCalculationParam,
} from '@/lib/queryFns/calculations';
import { IHasFormDataAndName } from '@/types/calculations';
import { MutationFunction, useMutation, useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { useTranslations } from 'next-intl';
import { Dispatch, SetStateAction, useEffect } from 'react';
import { FieldValues, UseFormReturn } from 'react-hook-form';
import { toast } from 'sonner';
import useConsentModal from './useConsentModal';
import useLoadingStore from './useLoadingStore';

// Changes are sent one after another, so that a slow request can't bring back an older value.
const CHANGE_SCOPE = { id: 'changeCalculation' };

interface IUseCalculationMutations<
	TFormData extends FieldValues,
	TReportProps,
	TCalculation extends IHasFormDataAndName<TFormData>,
> {
	queryKey: CalculationsCollection;
	activeCalculation: TCalculation | null;
	setActiveCalculation: Dispatch<SetStateAction<TCalculation | null>>;
	setReport: Dispatch<SetStateAction<TReportProps | null>>;
	setSaveModalOpen: (value: SetStateAction<boolean>) => void;
	setRenameModalOpen: (value: SetStateAction<boolean>) => void;
	deleteMutationFn: MutationFunction<TCalculation, IDeleteCalculationParam>;
	renameMutationFn: MutationFunction<TCalculation, IRenameCalculationParam<TCalculation>>;
	saveMutationFn: MutationFunction<TCalculation, ISaveCalculationParam<TFormData>>;
	updateMutationFn: MutationFunction<
		TCalculation,
		IUpdateCalculationParam<TFormData, TCalculation>
	>;
	form: UseFormReturn<TFormData>;
	defaultValues: TFormData;
}

const useCalculationMutations = <
	TFormData extends FieldValues,
	TReportProps,
	TCalculation extends IHasFormDataAndName<TFormData>,
>({
	queryKey,
	activeCalculation,
	setActiveCalculation,
	setReport,
	setSaveModalOpen,
	setRenameModalOpen,
	deleteMutationFn,
	renameMutationFn,
	saveMutationFn,
	updateMutationFn,
	form,
	defaultValues,
}: IUseCalculationMutations<TFormData, TReportProps, TCalculation>) => {
	const queryClient = useQueryClient();
	const { setIsGlobalLoading } = useLoadingStore();
	const { ask: askForConsent, close: closeConsentModal } = useConsentModal();
	const t = useTranslations('common');

	// The question belongs to this calculator: don't leave it open on the next page.
	useEffect(() => closeConsentModal, [closeConsentModal]);

	const saveMutation = useMutation<TCalculation, unknown, ISaveCalculationParam<TFormData>>({
		mutationKey: [SAVE_CALCULATION_MUTATION_KEY],
		mutationFn: saveMutationFn,
		onMutate: () => {
			setIsGlobalLoading(true);
		},
		onSuccess: (calculation) => {
			toast.success(t('calculationCreated'));
			setActiveCalculation(calculation);
			setSaveModalOpen(false);
		},
		onError: (err: any, params) => {
			const kind = getMissingConsent(err);

			if (kind) {
				askForConsent({
					kind,
					onAccept: () => saveMutation.mutate(params),
					onDecline: () => setSaveModalOpen(false),
				});
				return;
			}

			toast.error(err?.response?.data?.error || err.message || t('saveCalculationError'));
		},
		onSettled: () => {
			setIsGlobalLoading(false);
			queryClient.invalidateQueries({ queryKey: [queryKey] });
		},
	});

	const deleteMutation = useMutation<TCalculation, unknown, IDeleteCalculationParam>({
		mutationFn: deleteMutationFn,
		scope: CHANGE_SCOPE,
		onMutate: (params) => {
			const prevCalculations: TCalculation[] | undefined = queryClient.getQueryData([
				queryKey,
			]);

			queryClient.setQueryData<TCalculation[]>([queryKey], (old) => {
				return old?.filter((record) => record.id !== params.id);
			});

			return { prevCalculations };
		},
		onSuccess: (variables) => {
			toast.success(t('calculationDeleted'));

			if (activeCalculation?.id === variables.id) {
				setActiveCalculation(null);
				setReport(null);
				form.reset(defaultValues);
			}
		},
		onError: () => {
			toast.error(t('deleteCalculationError'));

			queryClient.invalidateQueries({ queryKey: [queryKey] });
		},
	});

	const renameMutation = useMutation({
		mutationFn: renameMutationFn,
		scope: CHANGE_SCOPE,
		onMutate(params) {
			const prevCalculations: TCalculation[] | undefined = queryClient.getQueryData([
				queryKey,
			]);

			const uneditedCalculation = prevCalculations?.find(
				(record) => record.id === params.updatedCalculation.id
			);

			queryClient.setQueryData<TCalculation[]>([queryKey], (old) => {
				if (!old) return;

				const index = old.findIndex((record) => record.id === params.updatedCalculation.id);

				old.splice(index, 1, params.updatedCalculation);

				return old;
			});

			setActiveCalculation(params.updatedCalculation);
			setRenameModalOpen(false);

			return { uneditedCalculation };
		},
		onSuccess: () => {
			toast.success(t('calculationRenamed'));
		},
		onError: (err, _, context) => {
			toast.error(
				isAxiosError(err) && err.response?.status === 400
					? err.response.data.error
					: t('renameCalculationError')
			);

			setActiveCalculation(context?.uneditedCalculation || null);
			setRenameModalOpen(true);

			queryClient.invalidateQueries({ queryKey: [queryKey] });
		},
	});

	const updateMutation = useMutation({
		mutationFn: updateMutationFn,
		scope: CHANGE_SCOPE,
		onMutate(params) {
			const prevCalculations: TCalculation[] | undefined = queryClient.getQueryData([
				queryKey,
			]);

			const uneditedCalculation = prevCalculations?.find(
				(record) => record.id === params.updatedCalculation.id
			);

			queryClient.setQueryData<TCalculation[]>([queryKey], (old) => {
				if (!old) return;

				const index = old.findIndex((record) => record.id === params.updatedCalculation.id);

				old.splice(index, 1, params.updatedCalculation);

				return old;
			});

			setActiveCalculation(params.updatedCalculation);

			return { uneditedCalculation };
		},
		onSuccess: () => {
			toast.success(t('calculationUpdated'));
		},
		onError: (err, params, context) => {
			const kind = getMissingConsent(err);

			if (kind) {
				askForConsent({ kind, onAccept: () => updateMutation.mutate(params) });
			} else {
				toast.error(
					isAxiosError(err) && err.response?.status === 400
						? err.response.data.error
						: t('updateCalculationError')
				);
			}

			setActiveCalculation(context?.uneditedCalculation || null);

			queryClient.invalidateQueries({ queryKey: [queryKey] });
		},
	});

	return { saveMutation, deleteMutation, renameMutation, updateMutation };
};

export default useCalculationMutations;
