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
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select';
import {
	CALORIES_BURNED_CALCULATIONS_API_URL,
	CALORIES_BURNED_CALCULATIONS_QUERY_KEY,
} from '@/constants/api';
import { fitnessActivities } from '@/constants/data';
import useCalculator from '@/hooks/useCalculator';
import useUnitsStore from '@/hooks/useUnits';
import { calculateCaloriesBurned } from '@/lib/calculatorFns/fitness';
import { getCalculations } from '@/lib/queryFns/calculations';
import { getUnitSymbol, UnitFields } from '@/lib/units';
import { createCaloriesBurnedFormDataSchema } from '@/schemas/fitness';
import { CaloriesBurnedReportProps, ICaloriesBurnedFormData } from '@/types/calculations';
import { zodResolver } from '@hookform/resolvers/zod';
import { CaloriesBurnedCalculation } from '@prisma/client';
import { useQuery } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import Report from './Report';

export const caloriesBurnedUnitFields: UnitFields<ICaloriesBurnedFormData> = {
	bodyWeight: 'weight',
};

// Base units (kg, minutes).
const defaultValues: ICaloriesBurnedFormData = {
	activity: 'walkingModerate',
	bodyWeight: 70,
	duration: 60,
};

interface CalculatorProps {
	children: React.ReactNode;
}

const Calculator = ({ children }: CalculatorProps) => {
	const t = useTranslations('fitness');
	const tValidation = useTranslations('validation');
	const { units } = useUnitsStore();

	const schema = useMemo(
		() => createCaloriesBurnedFormDataSchema(units, tValidation),
		[units, tValidation]
	);

	const form = useForm<ICaloriesBurnedFormData>({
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
		report,
		saveModalOpen,
		importModalOpen,
		renameModalOpen,
		setRenameModalOpen,
		activeCalculation,
		closeRenameModal,
		handleImportStart,
		closeImportModal,
	} = useCalculator<
		ICaloriesBurnedFormData,
		CaloriesBurnedReportProps,
		CaloriesBurnedCalculation
	>({
		apiUrl: CALORIES_BURNED_CALCULATIONS_API_URL,
		queryKey: CALORIES_BURNED_CALCULATIONS_QUERY_KEY,
		defaultValues,
		form,
		calcFn: calculateCaloriesBurned,
		unitFields: caloriesBurnedUnitFields,
	});

	const { status: sessionStatus } = useSession();

	const {
		data: calculations,
		isLoading: isCalculationsLoading,
		isFetching,
	} = useQuery<CaloriesBurnedCalculation[] | null>({
		queryKey: [CALORIES_BURNED_CALCULATIONS_QUERY_KEY],
		queryFn: () => getCalculations(CALORIES_BURNED_CALCULATIONS_API_URL),
		staleTime: 1_000 * 60 * 10, // 10 minutes
		enabled: sessionStatus === 'authenticated',
	});

	return (
		<>
			<FormContainer>
				<FormControlsTop<ICaloriesBurnedFormData, CaloriesBurnedCalculation>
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
						<FormGroup>
							<FormField
								control={form.control}
								name="activity"
								render={({ field }) => (
									<FormItem className="w-full">
										<FormLabel>{t('caloriesBurned.activity')}</FormLabel>

										<Select onValueChange={field.onChange} value={field.value}>
											<FormControl>
												<SelectTrigger>
													<SelectValue
														placeholder={t(
															'caloriesBurned.selectActivity'
														)}
													/>
												</SelectTrigger>
											</FormControl>

											<SelectContent>
												{fitnessActivities.map((activity) => (
													<SelectItem
														key={`activity-${activity.value}`}
														value={activity.value}
													>
														{t(
															`options.fitnessActivities.${activity.value}`
														)}
													</SelectItem>
												))}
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
								name="bodyWeight"
								render={({ field }) => (
									<FormItem className="w-full">
										<FormLabel>{t('caloriesBurned.bodyWeight')}</FormLabel>
										<FormControl>
											<NumberInputWithIcon
												{...field}
												name="bodyWeight"
												iconType="unit"
												unitSymbol={getUnitSymbol('weight', units.weight)}
											/>
										</FormControl>

										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={form.control}
								name="duration"
								render={({ field }) => (
									<FormItem className="w-full">
										<FormLabel>{t('caloriesBurned.duration')}</FormLabel>
										<FormControl>
											<HoursMinutesInput {...field} name="duration" />
										</FormControl>

										<FormMessage />
									</FormItem>
								)}
							/>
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
