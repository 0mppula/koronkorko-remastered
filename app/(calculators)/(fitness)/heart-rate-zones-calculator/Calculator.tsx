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
	HEART_RATE_ZONES_CALCULATIONS_API_URL,
	HEART_RATE_ZONES_CALCULATIONS_QUERY_KEY,
} from '@/constants/api';
import useCalculator from '@/hooks/useCalculator';
import { calculateHeartRateZones } from '@/lib/calculatorFns/fitness';
import { getCalculations } from '@/lib/queryFns/calculations';
import { createHeartRateZonesFormDataSchema } from '@/schemas/fitness';
import { HeartRateZonesReportProps, IHeartRateZonesFormData } from '@/types/calculations';
import { zodResolver } from '@hookform/resolvers/zod';
import { HeartRateZonesCalculation } from '@prisma/client';
import { useQuery } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import Report from './Report';

const defaultValues: IHeartRateZonesFormData = {
	age: 40,
	restingHeartRate: null,
	maxHeartRate: null,
};

interface CalculatorProps {
	children: React.ReactNode;
}

const Calculator = ({ children }: CalculatorProps) => {
	const t = useTranslations('fitness');
	const tValidation = useTranslations('validation');

	const schema = useMemo(() => createHeartRateZonesFormDataSchema(tValidation), [tValidation]);

	const form = useForm<IHeartRateZonesFormData>({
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
		IHeartRateZonesFormData,
		HeartRateZonesReportProps,
		HeartRateZonesCalculation
	>({
		apiUrl: HEART_RATE_ZONES_CALCULATIONS_API_URL,
		queryKey: HEART_RATE_ZONES_CALCULATIONS_QUERY_KEY,
		defaultValues,
		form,
		calcFn: calculateHeartRateZones,
	});

	const { status: sessionStatus } = useSession();

	const {
		data: calculations,
		isLoading: isCalculationsLoading,
		isFetching,
	} = useQuery<HeartRateZonesCalculation[] | null>({
		queryKey: [HEART_RATE_ZONES_CALCULATIONS_QUERY_KEY],
		queryFn: () => getCalculations(HEART_RATE_ZONES_CALCULATIONS_API_URL),
		staleTime: 1_000 * 60 * 10, // 10 minutes
		enabled: sessionStatus === 'authenticated',
	});

	return (
		<>
			<FormContainer>
				<FormControlsTop<IHeartRateZonesFormData, HeartRateZonesCalculation>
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
							name="age"
							render={({ field }) => (
								<FormItem className="w-full">
									<FormLabel>{t('heartRateZones.age')}</FormLabel>
									<FormControl>
										<Input
											{...field}
											name="age"
											placeholder="40"
											step="1"
											type="number"
											min={18}
										/>
									</FormControl>

									<FormMessage />
								</FormItem>
							)}
						/>

						<FormGroup>
							<FormField
								control={form.control}
								name="restingHeartRate"
								render={({ field }) => (
									<FormItem className="w-full">
										<FormLabel>
											{t('heartRateZones.restingHeartRateOptional')}
										</FormLabel>
										<FormControl>
											<NumberInputWithIcon
												{...field}
												value={field.value ?? ''}
												name="restingHeartRate"
												iconType="unit"
												unitSymbol="bpm"
												placeholder=""
											/>
										</FormControl>

										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={form.control}
								name="maxHeartRate"
								render={({ field }) => (
									<FormItem className="w-full">
										<FormLabel>
											{t('heartRateZones.maxHeartRateOptional')}
										</FormLabel>
										<FormControl>
											<NumberInputWithIcon
												{...field}
												value={field.value ?? ''}
												name="maxHeartRate"
												iconType="unit"
												unitSymbol="bpm"
												placeholder=""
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
