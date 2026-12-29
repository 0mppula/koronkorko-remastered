'use client';

import FormContainer from '@/components/Form/FormContainer';
import FormControlsTop from '@/components/Form/FormControlsTop';
import FormGroup from '@/components/Form/FormGroup';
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
import { Input } from '@/components/ui/input';
import {
	ONE_REP_MAX_CALCULATIONS_API_URL,
	ONE_REP_MAX_CALCULATIONS_QUERY_KEY,
} from '@/constants/api';
import useCalculator from '@/hooks/useCalculator';
import useUnitsStore from '@/hooks/useUnits';
import { calculateOneRepMax } from '@/lib/calculatorFns/fitness';
import { getCalculations } from '@/lib/queryFns/calculations';
import { getUnitSymbol, UnitFields } from '@/lib/units';
import { createOneRepMaxFormDataSchema } from '@/schemas/fitness';
import { IOneRepMaxFormData, OneRepMaxReportProps } from '@/types/calculations';
import { zodResolver } from '@hookform/resolvers/zod';
import { OneRepMaxCalculation } from '@prisma/client';
import { useQuery } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import Report from './Report';

export const oneRepMaxUnitFields: UnitFields<IOneRepMaxFormData> = {
	weight: 'weight',
};

// Base units (kg).
const defaultValues: IOneRepMaxFormData = {
	weight: 100,
	reps: 5,
};

interface CalculatorProps {
	children: React.ReactNode;
}

const Calculator = ({ children }: CalculatorProps) => {
	const t = useTranslations('fitness');
	const tValidation = useTranslations('validation');
	const { units } = useUnitsStore();

	const schema = useMemo(
		() => createOneRepMaxFormDataSchema(units, tValidation),
		[units, tValidation]
	);

	const form = useForm<IOneRepMaxFormData>({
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
	} = useCalculator<IOneRepMaxFormData, OneRepMaxReportProps, OneRepMaxCalculation>({
		apiUrl: ONE_REP_MAX_CALCULATIONS_API_URL,
		queryKey: ONE_REP_MAX_CALCULATIONS_QUERY_KEY,
		defaultValues,
		form,
		calcFn: calculateOneRepMax,
		unitFields: oneRepMaxUnitFields,
	});

	const { status: sessionStatus } = useSession();

	const {
		data: calculations,
		isLoading: isCalculationsLoading,
		isFetching,
	} = useQuery<OneRepMaxCalculation[] | null>({
		queryKey: [ONE_REP_MAX_CALCULATIONS_QUERY_KEY],
		queryFn: () => getCalculations(ONE_REP_MAX_CALCULATIONS_API_URL),
		staleTime: 1_000 * 60 * 10, // 10 minutes
		enabled: sessionStatus === 'authenticated',
	});

	return (
		<>
			<FormContainer>
				<FormControlsTop<IOneRepMaxFormData, OneRepMaxCalculation>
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
								name="weight"
								render={({ field }) => (
									<FormItem className="w-full">
										<FormLabel>{t('oneRepMax.weightLifted')}</FormLabel>
										<FormControl>
											<NumberInputWithIcon
												{...field}
												name="weight"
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
								name="reps"
								render={({ field }) => (
									<FormItem className="w-full">
										<FormLabel>{t('oneRepMax.reps')}</FormLabel>
										<FormControl>
											<Input
												{...field}
												name="reps"
												placeholder="5"
												step="1"
												type="number"
												min={1}
											/>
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
