'use client';

import FormContainer from '@/components/Form/FormContainer';
import FormControlsTop from '@/components/Form/FormControlsTop';
import FormGroup from '@/components/Form/FormGroup';
import HoursMinutesInput from '@/components/Form/HoursMinutesInput';
import NumberInputWithIcon from '@/components/Form/NumberInputWithIcon';
import SubmitButton from '@/components/Form/SubmitButton';
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@/components/ui/form';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
	RUNNING_PACE_CALCULATIONS_API_URL,
	RUNNING_PACE_CALCULATIONS_QUERY_KEY,
} from '@/constants/api';
import { runningPaceSolveForOptions } from '@/constants/data';
import { runningPaceDefaultValues as defaultValues } from '@/constants/defaultInputs';
import useCalculator from '@/hooks/useCalculator';
import useUnitsStore from '@/hooks/useUnits';
import { calculateRunningPace } from '@/lib/calculatorFns/fitness';
import { getCalculations } from '@/lib/queryFns/calculations';
import { getUnitSymbol, UnitFields } from '@/lib/units';
import { createRunningPaceFormDataSchema } from '@/schemas/fitness';
import { IRunningPaceFormData, RunningPaceReportProps } from '@/types/calculations';
import { zodResolver } from '@hookform/resolvers/zod';
import { RunningPaceCalculation } from '@prisma/client';
import { useQuery } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import Report from './Report';

export const runningPaceUnitFields: UnitFields<IRunningPaceFormData> = {
	distance: 'runningDistance',
	pace: 'pace',
};

interface CalculatorProps {
	children: React.ReactNode;
}

const Calculator = ({ children }: CalculatorProps) => {
	const t = useTranslations('fitness');
	const tValidation = useTranslations('validation');
	const { units } = useUnitsStore();

	const schema = useMemo(
		() => createRunningPaceFormDataSchema(units, tValidation),
		[units, tValidation]
	);

	const form = useForm<IRunningPaceFormData>({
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
	} = useCalculator<IRunningPaceFormData, RunningPaceReportProps, RunningPaceCalculation>({
		apiUrl: RUNNING_PACE_CALCULATIONS_API_URL,
		queryKey: RUNNING_PACE_CALCULATIONS_QUERY_KEY,
		defaultValues,
		form,
		calcFn: calculateRunningPace,
		unitFields: runningPaceUnitFields,
	});

	const { status: sessionStatus } = useSession();

	const {
		data: calculations,
		isLoading: isCalculationsLoading,
		isFetching,
	} = useQuery<RunningPaceCalculation[] | null>({
		queryKey: [RUNNING_PACE_CALCULATIONS_QUERY_KEY],
		queryFn: () => getCalculations(RUNNING_PACE_CALCULATIONS_API_URL),
		staleTime: 1_000 * 60 * 10, // 10 minutes
		enabled: sessionStatus === 'authenticated',
	});

	const solveFor = form.watch('solveFor');

	return (
		<>
			<FormContainer>
				<FormControlsTop<IRunningPaceFormData, RunningPaceCalculation>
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
							name="solveFor"
							render={({ field }) => (
								<FormItem className="w-full">
									<FormLabel>{t('runningPace.solveFor')}</FormLabel>
									<FormControl>
										<RadioGroup
											ref={field.ref}
											name={field.name}
											value={field.value}
											onValueChange={(value) => {
												// Errors of the hidden field would show stale when it's shown again.
												form.clearErrors();
												field.onChange(value);
												// The field solved for until now is asked for next.
												fillEmptyFields([solveFor]);
											}}
											className="flex flex-wrap gap-x-6 gap-y-2 pt-1"
										>
											{runningPaceSolveForOptions.map((option) => (
												<FormItem
													key={`solveFor-${option.value}`}
													className="flex items-center gap-2 space-y-0"
												>
													<FormControl>
														<RadioGroupItem value={option.value} />
													</FormControl>
													<FormLabel className="font-normal">
														{t(
															`options.runningPaceSolveForOptions.${option.value}`
														)}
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
							{solveFor !== 'distance' && (
								<FormField
									control={form.control}
									name="distance"
									render={({ field }) => (
										<FormItem className="w-full">
											<FormLabel>{t('runningPace.distance')}</FormLabel>
											<FormControl>
												<NumberInputWithIcon
													{...field}
													value={field.value ?? ''}
													name="distance"
													iconType="unit"
													unitSymbol={getUnitSymbol(
														'runningDistance',
														units.runningDistance
													)}
													placeholder=""
												/>
											</FormControl>

											<FormMessage />
										</FormItem>
									)}
								/>
							)}

							{solveFor !== 'time' && (
								<FormField
									control={form.control}
									name="time"
									render={({ field }) => (
										<FormItem className="w-full">
											<FormLabel>{t('runningPace.time')}</FormLabel>
											<FormControl>
												<HoursMinutesInput {...field} name="time" />
											</FormControl>

											<FormMessage />
										</FormItem>
									)}
								/>
							)}

							{solveFor !== 'pace' && (
								<FormField
									control={form.control}
									name="pace"
									render={({ field }) => (
										<FormItem className="w-full">
											<FormLabel>{t('runningPace.pace')}</FormLabel>
											<FormControl>
												<NumberInputWithIcon
													{...field}
													value={field.value ?? ''}
													name="pace"
													iconType="unit"
													unitSymbol={getUnitSymbol('pace', units.pace)}
													placeholder=""
												/>
											</FormControl>

											<FormMessage />
										</FormItem>
									)}
								/>
							)}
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
