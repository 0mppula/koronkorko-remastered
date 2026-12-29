import {
	CalculationsApiUrl,
	CalculationsCollection,
	SAVE_CALCULATION_MUTATION_KEY,
} from '@/constants/api';
import {
	deleteCalculation,
	renameCalculation,
	saveCalculation,
	updateCalculation,
} from '@/lib/queryFns/calculations';
import { getMissingDefaults, withMissingInputs } from '@/lib/savedInputs';
import {
	BASE_UNITS,
	changeFormDataUnits,
	formDataFromBaseUnits,
	formDataToExactBaseUnits,
	GetUnitContext,
	UnitFields,
	UnitFormValues,
	unitFormValuesFromBase,
	UnitPreferences,
	unitQuantities,
	withoutRowIds,
	withRowIds,
} from '@/lib/units';
import { ICalculationNameFormData, IHasFormDataAndName } from '@/types/calculations';
import { useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FieldValues, Path, UseFormReturn } from 'react-hook-form';
import { toast } from 'sonner';
import useCalculationMutations from './useCalculationMutations';
import useUnitsStore from './useUnits';

interface IUseCalculator<TFormData extends FieldValues, TReportProps> {
	calcFn: (formData: TFormData) => TReportProps;
	defaultValues: TFormData;
	form: UseFormReturn<TFormData>;
	apiUrl: CalculationsApiUrl;
	queryKey: CalculationsCollection;
	// Fields entered in the user's units; defaultValues, calcFn and saved data use base units.
	unitFields?: UnitFields<TFormData>;
	// Must be a stable reference, like unitFields.
	getUnitContext?: GetUnitContext<TFormData>;
}

const useCalculator = <
	TFormData extends FieldValues,
	TReportProps,
	TCalculation extends IHasFormDataAndName<TFormData>,
>({
	calcFn,
	defaultValues,
	form,
	apiUrl,
	queryKey,
	unitFields,
	getUnitContext,
}: IUseCalculator<TFormData, TReportProps>) => {
	const [activeCalculation, setActiveCalculation] = useState<TCalculation | null>(null);
	const [report, setReport] = useState<TReportProps | null>(null);
	const [saveModalOpen, setSaveModalOpen] = useState(false);
	const [importModalOpen, setImportModalOpen] = useState(false);
	const [renameModalOpen, setRenameModalOpen] = useState(false);

	const { status: sessionStatus } = useSession();
	const { units } = useUnitsStore();
	const queryClient = useQueryClient();
	const t = useTranslations('common');
	const tValidation = useTranslations('validation');

	const isAuthenticated = sessionStatus === 'authenticated';

	// The form values last set from base units, with the exact base values behind them.
	const unitFormValuesRef = useRef<UnitFormValues<TFormData> | null>(null);

	const toBaseUnits = useCallback(
		(formData: TFormData) =>
			unitFields
				? formDataToExactBaseUnits(
						formData,
						unitFields,
						units,
						unitFormValuesRef.current,
						getUnitContext
					)
				: formData,
		[unitFields, units, getUnitContext]
	);

	const fromBaseUnits = useCallback(
		(formData: TFormData) =>
			unitFields
				? formDataFromBaseUnits(formData, unitFields, units, getUnitContext)
				: formData,
		[unitFields, units, getUnitContext]
	);

	const formDefaultValues = useMemo(
		() =>
			unitFields
				? withRowIds(fromBaseUnits(defaultValues), unitFields)
				: fromBaseUnits(defaultValues),
		[fromBaseUnits, defaultValues, unitFields]
	);

	// Row ids are form-only and never stored.
	const stripRowIds = useCallback(
		(formData: TFormData) => (unitFields ? withoutRowIds(formData, unitFields) : formData),
		[unitFields]
	);

	// Starts at base units so the base-unit defaults are converted on mount.
	const prevUnitsRef = useRef<UnitPreferences>(BASE_UNITS);

	const resetFormFromBase = useCallback(
		(baseFormData: TFormData) => {
			if (!unitFields) {
				form.reset(baseFormData);
				return;
			}

			const values = unitFormValuesFromBase(baseFormData, unitFields, units, getUnitContext);

			unitFormValuesRef.current = values;
			form.reset(values.formData);
		},
		[unitFields, units, form, getUnitContext]
	);

	// Keep the same physical values in the form when the user changes units.
	useEffect(() => {
		if (!unitFields) return;

		const prevUnits = prevUnitsRef.current;
		prevUnitsRef.current = units;

		if (
			unitQuantities.every(({ value: quantity }) => prevUnits[quantity] === units[quantity])
		) {
			return;
		}

		const values = changeFormDataUnits(
			form.getValues(),
			unitFields,
			prevUnits,
			units,
			unitFormValuesRef.current,
			getUnitContext
		);

		unitFormValuesRef.current = values;
		form.reset(values.formData);
	}, [unitFields, units, form, getUnitContext]);

	const {
		deleteMutation: { mutate: deleteMutate },
		renameMutation: { mutate: renameMutate },
		saveMutation: { mutate: saveMutate },
		updateMutation: { mutate: updateMutate },
	} = useCalculationMutations<TFormData, TReportProps, TCalculation>({
		queryKey,
		activeCalculation,
		setActiveCalculation,
		setReport,
		setSaveModalOpen,
		setRenameModalOpen,
		deleteMutationFn: deleteCalculation,
		renameMutationFn: renameCalculation,
		saveMutationFn: saveCalculation,
		updateMutationFn: updateCalculation,
		defaultValues: formDefaultValues,
		form,
	});

	const onCalculate = useCallback(
		(formData: TFormData) => {
			setReport(calcFn(toBaseUnits(formData)));
		},
		[setReport, calcFn, toBaseUnits]
	);

	const resetForm = useCallback(() => {
		setReport(null);
		toast.success(t('calculatorCleared'));

		resetFormFromBase(defaultValues);
	}, [setReport, resetFormFromBase, defaultValues, t]);

	const handleSaveUpdateStart = useCallback(async () => {
		const startIfFormIsValid = (_: TFormData) => {
			if (activeCalculation) {
				const savedFormData = withMissingInputs(activeCalculation.formData, defaultValues);

				// Only update if the form data has changed (compared in the user's units)
				if (
					JSON.stringify(stripRowIds(fromBaseUnits(savedFormData))) !==
					JSON.stringify(stripRowIds(form.getValues()))
				) {
					updateMutate({
						apiUrl,
						updatedCalculation: {
							...activeCalculation,
							formData: stripRowIds(toBaseUnits(form.getValues())),
						},
					});
				} else {
					toast.success(t('calculationUpdated'));
				}
			} else {
				setSaveModalOpen(true);
			}
		};

		if (isAuthenticated) {
			// Runs the body of the function only if the form is valid, else it will show errors.
			form.handleSubmit(startIfFormIsValid, () => toast.error(t('invalidFieldValues')))();
		} else {
			toast.error(t('logInToSave'));
		}
	}, [
		activeCalculation,
		updateMutate,
		apiUrl,
		defaultValues,
		form,
		setSaveModalOpen,
		isAuthenticated,
		fromBaseUnits,
		toBaseUnits,
		stripRowIds,
		t,
	]);

	const closeSaveModal = useCallback(() => {
		setSaveModalOpen(false);
	}, [setSaveModalOpen]);

	const closeRenameModal = useCallback(() => {
		setRenameModalOpen(false);
	}, [setRenameModalOpen]);

	const closeImportModal = useCallback(() => {
		setImportModalOpen(false);
	}, [setImportModalOpen]);

	const handleSave = useCallback(
		(data: ICalculationNameFormData) => {
			// Read from the cache: isPending only updates after a re-render.
			if (queryClient.isMutating({ mutationKey: [SAVE_CALCULATION_MUTATION_KEY] }) > 0) {
				return;
			}

			saveMutate({
				apiUrl,
				name: data.name,
				formData: stripRowIds(toBaseUnits(form.getValues())),
				limitMessage: tValidation('calculationLimitReached'),
			});
		},
		[saveMutate, apiUrl, form, toBaseUnits, stripRowIds, queryClient, tValidation]
	);

	const handleRename = useCallback(
		(data: ICalculationNameFormData) => {
			if (!activeCalculation) return;
			// Only update if the name has changed
			if (activeCalculation.name === data.name) {
				setRenameModalOpen(false);
			} else {
				renameMutate({
					apiUrl,
					updatedCalculation: { ...activeCalculation, name: data.name },
				});
			}
		},
		[activeCalculation, renameMutate, apiUrl, setRenameModalOpen]
	);

	const handleClose = useCallback(() => {
		setActiveCalculation(null);
		setReport(null);
		resetFormFromBase(defaultValues);
		toast.success(t('calculationClosed'));
	}, [setActiveCalculation, setReport, resetFormFromBase, defaultValues, t]);

	const handleDelete = useCallback(
		(id: string) => {
			deleteMutate({ apiUrl, id });
		},
		[deleteMutate, apiUrl]
	);

	const handleImport = useCallback(
		async (calculation: TCalculation) => {
			const { name } = calculation;
			const formData = withMissingInputs(calculation.formData, defaultValues);

			setActiveCalculation({ ...calculation, formData });
			setImportModalOpen(false);
			resetFormFromBase(formData);

			// Stored values may be invalid (e.g. saved before stricter validation), so only
			// calculate if they pass the form schema. Otherwise show the field errors to fix.
			if (await form.trigger()) {
				toast.success(t('calculationImported', { name }));
				setReport(calcFn(formData));
			} else {
				toast.error(t('calculationHasInvalidValues', { name }));
				setReport(null);
			}
		},
		[
			defaultValues,
			setActiveCalculation,
			setImportModalOpen,
			setReport,
			calcFn,
			form,
			resetFormFromBase,
			t,
		]
	);

	const handleImportStart = useCallback(() => {
		if (isAuthenticated) {
			setImportModalOpen(true);
		} else {
			toast.error(t('logInToImport'));
		}
	}, [isAuthenticated, setImportModalOpen, t]);

	// Call it with the fields that a newly chosen question shows, never with fields shown before.
	const fillEmptyFields = useCallback(
		(fields: readonly Path<TFormData>[]) => {
			const formData = form.getValues();
			const missing = getMissingDefaults(formData, fields, formDefaultValues);
			const values = unitFormValuesRef.current;

			if (values) {
				unitFormValuesRef.current = {
					formData: { ...values.formData, ...missing },
					baseFormData: {
						...values.baseFormData,
						...getMissingDefaults(formData, fields, defaultValues),
					},
				};
			}

			for (const field of fields) {
				if (field in missing) form.setValue(field, missing[field]!);
			}
		},
		[form, formDefaultValues, defaultValues]
	);

	const ifFieldIsEmpty = useCallback((e: React.FocusEvent<HTMLInputElement>) => {
		return e.target.value === '';
	}, []);

	return {
		onCalculate,
		resetForm,
		handleSaveUpdateStart,
		closeSaveModal,
		handleSave,
		handleRename,
		handleClose,
		handleDelete,
		handleImport,
		fillEmptyFields,
		report,
		setReport,
		saveModalOpen,
		setSaveModalOpen,
		importModalOpen,
		setImportModalOpen,
		renameModalOpen,
		setRenameModalOpen,
		activeCalculation,
		setActiveCalculation,
		ifFieldIsEmpty,
		closeRenameModal,
		handleImportStart,
		closeImportModal,
	};
};

export default useCalculator;
