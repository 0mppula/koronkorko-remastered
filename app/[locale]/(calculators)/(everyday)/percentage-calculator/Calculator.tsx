'use client';

import FormContainer from '@/components/Form/FormContainer';
import FormControlsTop from '@/components/Form/FormControlsTop';
import FormGroup from '@/components/Form/FormGroup';
import NumberInputWithIcon from '@/components/Form/NumberInputWithIcon';
import SubmitButton from '@/components/Form/SubmitButton';
import {
	Form,
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@/components/ui/form';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { getCalculationsApiUrl, getCalculationsQueryKey } from '@/constants/api';
import { percentageKinds } from '@/constants/data';
import { percentageDefaultValues as defaultValues } from '@/constants/defaultInputs';
import useCalculator from '@/hooks/useCalculator';
import { calculatePercentage, getPercentageFields } from '@/lib/calculatorFns/everyday';
import { getCalculations } from '@/lib/queryFns/calculations';
import { createPercentageFormDataSchema } from '@/schemas/everyday';
import {
	IPercentageFormData,
	PercentageCalculation,
	PercentageKind,
	PercentageReportProps,
} from '@/types/calculations';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import Report from './Report';

const apiUrl = getCalculationsApiUrl('percentage');
const queryKey = getCalculationsQueryKey('percentage');

const getFieldNames = (kind: PercentageKind) => getPercentageFields(kind).map(({ name }) => name);

interface CalculatorProps {
	children: React.ReactNode;
}

const Calculator = ({ children }: CalculatorProps) => {
	const t = useTranslations('everyday');
	const tValidation = useTranslations('validation');

	const schema = useMemo(() => createPercentageFormDataSchema(tValidation), [tValidation]);

	const form = useForm<IPercentageFormData>({
		resolver: zodResolver(schema),
		defaultValues,
	});

	const {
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
		saveModalOpen,
		importModalOpen,
		renameModalOpen,
		setRenameModalOpen,
		activeCalculation,
		closeRenameModal,
		handleImportStart,
		closeImportModal,
	} = useCalculator<IPercentageFormData, PercentageReportProps, PercentageCalculation>({
		apiUrl,
		queryKey,
		defaultValues,
		form,
		calcFn: calculatePercentage,
	});

	const { status: sessionStatus } = useSession();

	const {
		data: calculations,
		isLoading: isCalculationsLoading,
		isFetching,
	} = useQuery<PercentageCalculation[] | null>({
		queryKey: [queryKey],
		queryFn: () => getCalculations(apiUrl),
		staleTime: 1_000 * 60 * 10, // 10 minutes
		enabled: sessionStatus === 'authenticated',
	});

	const kind = form.watch('kind');

	return (
		<>
			<FormContainer>
				<FormControlsTop<IPercentageFormData, PercentageCalculation>
					reset={resetForm}
					handleSaveUpdateStart={handleSaveUpdateStart}
					activeCalculation={activeCalculation}
					closeCalculation={handleClose}
					renameStart={() => setRenameModalOpen(true)}
					isSaveModalOpen={saveModalOpen}
					handleCloseSaveModal={closeSaveModal}
					handleSave={handleSave}
					isRenameModalOpen={renameModalOpen}
					handleCloseRenameModal={closeRenameModal}
					handleRename={handleRename}
					isImportModalOpen={importModalOpen}
					handleImportStart={handleImportStart}
					handleDelete={handleDelete}
					calculations={calculations}
					isLoading={isCalculationsLoading || isFetching}
					handleImport={handleImport}
					closeImportModal={closeImportModal}
				/>

				<Form {...form}>
					<form onSubmit={form.handleSubmit(onCalculate)} className="space-y-4">
						<FormField
							control={form.control}
							name="kind"
							render={({ field }) => (
								<FormItem className="w-full">
									<FormLabel>{t('percentage.kind')}</FormLabel>
									<FormControl>
										<RadioGroup
											ref={field.ref}
											name={field.name}
											value={field.value}
											onValueChange={(value: PercentageKind) => {
												// Errors of a hidden field would show stale when it's shown again.
												form.clearErrors();
												field.onChange(value);
												fillEmptyFields(
													getFieldNames(value).filter(
														(name) =>
															!getFieldNames(kind).includes(name)
													)
												);
											}}
											className="pt-1"
										>
											{percentageKinds.map(({ value }) => (
												<FormItem
													key={`kind-${value}`}
													className="flex items-center gap-2 space-y-0"
												>
													<FormControl>
														<RadioGroupItem
															value={value}
															className="shrink-0"
														/>
													</FormControl>
													<FormLabel className="font-normal">
														{t(`options.percentageKinds.${value}`)}
													</FormLabel>
												</FormItem>
											))}
										</RadioGroup>
									</FormControl>

									<FormMessage />
								</FormItem>
							)}
						/>

						<FormGroup>
							{getPercentageFields(kind).map(({ name, label }) => (
								<FormField
									key={name}
									control={form.control}
									name={name}
									render={({ field }) => (
										<FormItem className="w-full">
											<FormLabel>{t(`percentage.${label}`)}</FormLabel>
											<FormControl>
												<NumberInputWithIcon
													{...field}
													value={field.value ?? ''}
													name={name}
													iconType={
														name === 'percentage'
															? 'percentage'
															: 'none'
													}
													min0={false}
													placeholder=""
												/>
											</FormControl>

											{label === 'change' && (
												<FormDescription>
													{t('percentage.changeHint')}
												</FormDescription>
											)}

											<FormMessage />
										</FormItem>
									)}
								/>
							))}
						</FormGroup>

						<SubmitButton />
					</form>
				</Form>
			</FormContainer>

			{report && <Report report={report} />}

			{children}
		</>
	);
};

export default Calculator;
