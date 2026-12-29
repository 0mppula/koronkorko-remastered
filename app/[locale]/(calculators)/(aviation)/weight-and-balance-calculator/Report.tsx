'use client';

import CalculatorDisclaimer from '@/components/Report/CalculatorDisclaimer';
import ReportDivider from '@/components/Report/ReportDivider';
import ReportGroup from '@/components/Report/ReportGroup';
import ReportSection from '@/components/Report/ReportSection';
import ReportValue from '@/components/Report/ReportValue';
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@/components/ui/table';
import useUnitsStore from '@/hooks/useUnits';
import { formatBaseValue, formatMoment, getUnitSymbol } from '@/lib/units';
import { getFuelTypeLabel } from '@/lib/utils';
import { WeightAndBalanceReportProps } from '@/types/calculations';
import { useTranslations } from 'next-intl';

interface ReportProps {
	report: WeightAndBalanceReportProps;
}

const Report = ({ report }: ReportProps) => {
	const t = useTranslations('aviation');
	const { units } = useUnitsStore();

	const {
		fuelType,
		fuelDensity,
		stationResults,
		totalWeight,
		totalMoment,
		centerOfGravity,
		maxTakeoffWeight,
		maxTakeoffWeightMargin,
		exceedsMaxTakeoffWeight,
	} = report;

	const context = { fuelDensityKgPerL: fuelDensity };
	const hasFuelStation = stationResults.some(({ type }) => type === 'fuel');
	// Fuel entered in the weight unit (e.g. lb) would show the same value twice.
	const fuelIsInWeightUnit =
		getUnitSymbol('fuel', units.fuel) === getUnitSymbol('weight', units.weight);

	const formatWeight = (kg: number) => formatBaseValue(kg, 'weight', units.weight);
	const formatArm = (mm: number) => formatBaseValue(mm, 'arm', units.arm);

	const formatStationWeight = (fuel: number | null, weight: number) =>
		fuel === null || fuelIsInWeightUnit
			? formatWeight(weight)
			: `${formatBaseValue(fuel, 'fuel', units.fuel, context)} (${formatWeight(weight)})`;

	return (
		<ReportSection>
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>{t('weightAndBalance.station')}</TableHead>
						<TableHead className="text-end">{t('weightAndBalance.weight')}</TableHead>
						<TableHead className="text-end">{t('weightAndBalance.arm')}</TableHead>
						<TableHead className="text-end">{t('weightAndBalance.moment')}</TableHead>
					</TableRow>
				</TableHeader>

				<TableBody>
					{stationResults.map(({ name, fuel, weight, arm, moment }, index) => (
						<TableRow key={`station-${index}`}>
							<TableCell className="min-w-[8rem]">
								<ReportValue>{name}</ReportValue>
							</TableCell>
							<TableCell className="whitespace-nowrap text-end">
								<ReportValue>{formatStationWeight(fuel, weight)}</ReportValue>
							</TableCell>
							<TableCell className="whitespace-nowrap text-end">
								<ReportValue>{formatArm(arm)}</ReportValue>
							</TableCell>
							<TableCell className="whitespace-nowrap text-end">
								<ReportValue>{formatMoment(moment, units)}</ReportValue>
							</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>

			<ReportDivider />

			<ReportGroup
				header={t('weightAndBalance.totalWeight')}
				value={formatWeight(totalWeight)}
			/>

			<ReportGroup
				header={t('weightAndBalance.centerOfGravity')}
				value={
					centerOfGravity === null
						? t('weightAndBalance.notAvailable')
						: formatArm(centerOfGravity)
				}
			/>

			<ReportGroup
				header={t('weightAndBalance.totalMoment')}
				value={formatMoment(totalMoment, units)}
			/>

			<ReportGroup
				header={t('weightAndBalance.momentPer1000')}
				value={formatMoment(totalMoment, units, { index: true })}
			/>

			{hasFuelStation && (
				<ReportGroup
					header={t('weightAndBalance.fuelType')}
					value={`${getFuelTypeLabel(fuelType)} (${fuelDensity.toFixed(3)} kg/L)`}
				/>
			)}

			{maxTakeoffWeight != null && maxTakeoffWeightMargin !== null && (
				<>
					<ReportGroup
						header={t('weightAndBalance.maxTakeoffWeight')}
						value={formatWeight(maxTakeoffWeight)}
					/>

					<ReportGroup
						header={t('weightAndBalance.weightCheck')}
						value={
							exceedsMaxTakeoffWeight
								? t('weightAndBalance.exceedsMaxTakeoffWeight', {
										amount: formatWeight(-maxTakeoffWeightMargin),
									})
								: t('weightAndBalance.withinMaxTakeoffWeight', {
										amount: formatWeight(Math.max(0, maxTakeoffWeightMargin)),
									})
						}
						fullWidth
					/>
				</>
			)}

			<CalculatorDisclaimer category="aviation" />
		</ReportSection>
	);
};

export default Report;
