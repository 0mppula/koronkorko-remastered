'use client';

import { ButtonWithIcon } from '@/components/ButtonWithIcon';
import FormContainer from '@/components/Form/FormContainer';
import FormControlsTop from '@/components/Form/FormControlsTop';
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
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select';
import {
	WEIGHT_AND_BALANCE_CALCULATIONS_API_URL,
	WEIGHT_AND_BALANCE_CALCULATIONS_QUERY_KEY,
} from '@/constants/api';
import { fuelTypes, stationTypes } from '@/constants/data';
import useCalculator from '@/hooks/useCalculator';
import useUnitsStore from '@/hooks/useUnits';
import { calculateWeightAndBalance } from '@/lib/calculatorFns/aviation';
import { getCalculations } from '@/lib/queryFns/calculations';
import {
	createRowId,
	getUnitFractionDigits,
	getUnitSymbol,
	INCH_IN_MILLIMETRES,
	POUND_IN_KILOGRAMS,
	UnitFields,
	US_GALLON_IN_LITRES,
	withRowIds,
} from '@/lib/units';
import { getFuelUnitContext } from '@/lib/utils';
import { createWeightAndBalanceFormDataSchema, StationType } from '@/schemas/aviation';
import { isEmptyValue } from '@/schemas/shared';
import { IWeightAndBalanceFormData, WeightAndBalanceReportProps } from '@/types/calculations';
import { zodResolver } from '@hookform/resolvers/zod';
import { WeightAndBalanceCalculation } from '@prisma/client';
import { useQuery } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import Report from './Report';

const MAX_STATIONS = 20;

export const weightAndBalanceUnitFields: UnitFields<IWeightAndBalanceFormData> = {
	stations: { weight: 'weight', fuel: 'fuel', arm: 'arm' },
	maxTakeoffWeight: 'weight',
};

const lb = (value: number) => value * POUND_IN_KILOGRAMS;
const inches = (value: number) => value * INCH_IN_MILLIMETRES;

interface CalculatorProps {
	children: React.ReactNode;
}

const Calculator = ({ children }: CalculatorProps) => {
	const t = useTranslations('aviation');
	const tValidation = useTranslations('validation');
	const { units } = useUnitsStore();

	// Base units: kg, L and mm. FAA PHAK Fig. 10-5 (p. 10-7), front seat occupants split in two.
	const defaultValues = useMemo<IWeightAndBalanceFormData>(
		() => ({
			stations: [
				{
					name: t('weightAndBalance.defaultStations.emptyAircraft'),
					type: 'weight',
					weight: lb(2100),
					fuel: 0,
					arm: inches(78.3),
				},
				{
					name: t('weightAndBalance.defaultStations.pilot'),
					type: 'weight',
					weight: lb(170),
					fuel: 0,
					arm: inches(85),
				},
				{
					name: t('weightAndBalance.defaultStations.frontPassenger'),
					type: 'weight',
					weight: lb(170),
					fuel: 0,
					arm: inches(85),
				},
				{
					name: t('weightAndBalance.defaultStations.rearPassengers'),
					type: 'weight',
					weight: lb(350),
					fuel: 0,
					arm: inches(121),
				},
				{
					name: t('weightAndBalance.defaultStations.baggage'),
					type: 'weight',
					weight: lb(80),
					fuel: 0,
					arm: inches(150),
				},
				{
					name: t('weightAndBalance.defaultStations.fuel'),
					type: 'fuel',
					// 75 gal of AVGAS, as in the figure.
					weight: lb(450),
					fuel: 75 * US_GALLON_IN_LITRES,
					arm: inches(75),
				},
			],
			fuelType: 'avgas',
			maxTakeoffWeight: lb(3400),
		}),
		[t]
	);

	// With base units the unit effect doesn't reset the form on mount, so the rows get ids here.
	const initialFormValues = useMemo(
		() => withRowIds(defaultValues, weightAndBalanceUnitFields),
		[defaultValues]
	);

	const schema = useMemo(
		() => createWeightAndBalanceFormDataSchema(units, tValidation),
		[units, tValidation]
	);

	const form = useForm<IWeightAndBalanceFormData>({
		resolver: zodResolver(schema),
		defaultValues: initialFormValues,
	});

	const { fields, append, remove } = useFieldArray({ control: form.control, name: 'stations' });

	const stations = useWatch({ control: form.control, name: 'stations' });
	const hasFuelStation = stations?.some((station) => station?.type === 'fuel');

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
		IWeightAndBalanceFormData,
		WeightAndBalanceReportProps,
		WeightAndBalanceCalculation
	>({
		apiUrl: WEIGHT_AND_BALANCE_CALCULATIONS_API_URL,
		queryKey: WEIGHT_AND_BALANCE_CALCULATIONS_QUERY_KEY,
		defaultValues,
		form,
		calcFn: calculateWeightAndBalance,
		unitFields: weightAndBalanceUnitFields,
		getUnitContext: getFuelUnitContext,
	});

	const { status: sessionStatus } = useSession();

	const {
		data: calculations,
		isLoading: isCalculationsLoading,
		isFetching,
	} = useQuery<WeightAndBalanceCalculation[] | null>({
		queryKey: [WEIGHT_AND_BALANCE_CALCULATIONS_QUERY_KEY],
		queryFn: () => getCalculations(WEIGHT_AND_BALANCE_CALCULATIONS_API_URL),
		staleTime: 1_000 * 60 * 10, // 10 minutes
		enabled: sessionStatus === 'authenticated',
	});

	const weightSymbol = getUnitSymbol('weight', units.weight);
	const fuelSymbol = getUnitSymbol('fuel', units.fuel);
	const armSymbol = getUnitSymbol('arm', units.arm);
	const armFractionDigits = getUnitFractionDigits('arm', units.arm);
	const stationsError = form.formState.errors.stations?.root?.message;

	const addStation = () => {
		append({
			rowId: createRowId(),
			name: t('weightAndBalance.stationNumber', { number: String(fields.length + 1) }),
			type: 'weight',
			weight: 0,
			fuel: 0,
			arm: 0,
		});
	};

	return (
		<>
			<FormContainer>
				<FormControlsTop<IWeightAndBalanceFormData, WeightAndBalanceCalculation>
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
						{fields.map((field, index) => {
							const type = stations?.[index]?.type ?? field.type;
							const number = String(index + 1);
							const stationNumber = t('weightAndBalance.stationNumber', { number });

							return (
								<div
									key={field.id}
									role="group"
									aria-label={stationNumber}
									className="rounded-md border border-input p-3 sm:p-4"
								>
									<div className="mb-2 flex items-center justify-between gap-2">
										<p className="font-semibold">{stationNumber}</p>

										<ButtonWithIcon
											type="button"
											variant="outline"
											size="sm"
											icon={Trash2}
											iconPosition="start"
											aria-label={t('weightAndBalance.removeStationNumber', {
												number,
											})}
											disabled={fields.length <= 1}
											onClick={() => remove(index)}
										>
											{t('weightAndBalance.remove')}
										</ButtonWithIcon>
									</div>

									<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
										<FormField
											control={form.control}
											name={`stations.${index}.name`}
											render={({ field }) => (
												<FormItem className="w-full">
													<FormLabel>
														{t('weightAndBalance.name')}
													</FormLabel>
													<FormControl>
														<Input
															{...field}
															maxLength={30}
															autoComplete="off"
															className="bg-card"
														/>
													</FormControl>

													<FormMessage />
												</FormItem>
											)}
										/>

										<FormField
											control={form.control}
											name={`stations.${index}.type`}
											render={({ field }) => (
												<FormItem className="w-full">
													<FormLabel>
														{t('weightAndBalance.type')}
													</FormLabel>

													<Select
														onValueChange={(value: StationType) => {
															const shownField =
																`stations.${index}.${value}` as const;

															// Errors of the hidden field would show stale when it's shown again.
															form.clearErrors();
															field.onChange(value);

															// An opened calculation has no value for it.
															if (
																isEmptyValue(
																	form.getValues(shownField)
																)
															) {
																form.setValue(shownField, 0);
															}
														}}
														value={field.value}
													>
														<FormControl>
															<SelectTrigger>
																<SelectValue
																	placeholder={t(
																		'weightAndBalance.selectType'
																	)}
																/>
															</SelectTrigger>
														</FormControl>

														<SelectContent>
															{stationTypes.map((stationType) => (
																<SelectItem
																	key={`stationType-${stationType.value}`}
																	value={stationType.value}
																>
																	{t(
																		`options.stationTypes.${stationType.value}`
																	)}
																</SelectItem>
															))}
														</SelectContent>
													</Select>

													<FormMessage />
												</FormItem>
											)}
										/>

										{type === 'fuel' ? (
											<FormField
												control={form.control}
												name={`stations.${index}.fuel`}
												render={({ field }) => (
													<FormItem className="w-full">
														<FormLabel>
															{t('weightAndBalance.fuel')}
														</FormLabel>
														<FormControl>
															<NumberInputWithIcon
																{...field}
																value={field.value ?? ''}
																iconType="unit"
																unitSymbol={fuelSymbol}
																className="pe-20"
																placeholder=""
															/>
														</FormControl>

														<FormMessage />
													</FormItem>
												)}
											/>
										) : (
											<FormField
												control={form.control}
												name={`stations.${index}.weight`}
												render={({ field }) => (
													<FormItem className="w-full">
														<FormLabel>
															{t('weightAndBalance.weight')}
														</FormLabel>
														<FormControl>
															<NumberInputWithIcon
																{...field}
																value={field.value ?? ''}
																iconType="unit"
																unitSymbol={weightSymbol}
																placeholder=""
															/>
														</FormControl>

														<FormMessage />
													</FormItem>
												)}
											/>
										)}

										<FormField
											control={form.control}
											name={`stations.${index}.arm`}
											render={({ field }) => (
												<FormItem className="w-full">
													<FormLabel>
														{t('weightAndBalance.arm')}
													</FormLabel>
													<FormControl>
														<NumberInputWithIcon
															{...field}
															value={field.value ?? ''}
															iconType="unit"
															unitSymbol={armSymbol}
															fractionDigits={armFractionDigits}
															min0={false}
															placeholder=""
														/>
													</FormControl>

													<FormMessage />
												</FormItem>
											)}
										/>
									</div>
								</div>
							);
						})}

						{stationsError && (
							<p className="text-sm font-medium text-destructive">{stationsError}</p>
						)}

						<ButtonWithIcon
							type="button"
							variant="outline"
							icon={Plus}
							iconPosition="start"
							disabled={fields.length >= MAX_STATIONS}
							onClick={addStation}
						>
							{t('weightAndBalance.addStation')}
						</ButtonWithIcon>

						<div className="flex flex-col gap-4 sm:field-row">
							{hasFuelStation && (
								<FormField
									control={form.control}
									name="fuelType"
									render={({ field }) => (
										<FormItem className="w-full">
											<FormLabel>{t('weightAndBalance.fuelType')}</FormLabel>

											<Select
												onValueChange={field.onChange}
												value={field.value}
											>
												<FormControl>
													<SelectTrigger>
														<SelectValue
															placeholder={t(
																'weightAndBalance.selectFuelType'
															)}
														/>
													</SelectTrigger>
												</FormControl>

												<SelectContent>
													{fuelTypes.map((fuelType) => (
														<SelectItem
															key={`fuelType-${fuelType.value}`}
															value={fuelType.value}
														>
															{fuelType.label}
														</SelectItem>
													))}
												</SelectContent>
											</Select>

											<FormMessage />
										</FormItem>
									)}
								/>
							)}

							<FormField
								control={form.control}
								name="maxTakeoffWeight"
								render={({ field }) => (
									<FormItem className="w-full">
										<FormLabel>
											{t('weightAndBalance.maxTakeoffWeightOptional')}
										</FormLabel>
										<FormControl>
											<NumberInputWithIcon
												{...field}
												value={field.value ?? ''}
												iconType="unit"
												unitSymbol={weightSymbol}
												placeholder=""
											/>
										</FormControl>

										<FormMessage />
									</FormItem>
								)}
							/>
						</div>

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
