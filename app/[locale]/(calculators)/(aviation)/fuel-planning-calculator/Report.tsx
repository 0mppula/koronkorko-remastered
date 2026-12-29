'use client';

import CalculatorDisclaimer from '@/components/Report/CalculatorDisclaimer';
import ReportDivider from '@/components/Report/ReportDivider';
import ReportGroup from '@/components/Report/ReportGroup';
import ReportSection from '@/components/Report/ReportSection';
import useUnitsStore from '@/hooks/useUnits';
import { formatBaseValue, getPairedFuelUnit, getUnitOptions } from '@/lib/units';
import { formatHoursMinutes, formatMinutes, getFuelTypeLabel } from '@/lib/utils';
import { FuelPlanningReportProps } from '@/types/calculations';
import { useTranslations } from 'next-intl';

interface ReportProps {
	report: FuelPlanningReportProps;
}

const Report = ({ report }: ReportProps) => {
	const t = useTranslations('aviation');
	const { units } = useUnitsStore();

	const {
		fuelType,
		fuelDensity,
		fuelBurnRate,
		flightTime,
		reserveTime,
		taxiFuel,
		extraFuel,
		tripFuel,
		reserveFuel,
		totalFuel,
	} = report;

	const context = { fuelDensityKgPerL: fuelDensity };
	const pairedUnit = getPairedFuelUnit(units.fuel);
	const pairedIsMass =
		getUnitOptions('fuel').find((o) => o.value === pairedUnit)?.kind === 'mass';

	const formatFuel = (baseValue: number, unit: string = units.fuel) =>
		formatBaseValue(baseValue, 'fuel', unit, context);

	return (
		<ReportSection>
			<ReportGroup
				header={t('fuelPlanning.fuelType')}
				value={`${getFuelTypeLabel(fuelType)} (${fuelDensity.toFixed(3)} kg/L)`}
			/>

			<ReportGroup
				header={t('fuelPlanning.fuelBurnRate')}
				value={`${formatFuel(fuelBurnRate)}/h`}
			/>

			<ReportGroup
				header={t('fuelPlanning.flightTime')}
				value={formatHoursMinutes(flightTime)}
			/>

			<ReportGroup
				header={t('fuelPlanning.reserveTime')}
				value={formatMinutes(reserveTime)}
			/>

			<ReportDivider />

			<ReportGroup header={t('fuelPlanning.tripFuel')} value={formatFuel(tripFuel)} />

			<ReportGroup header={t('fuelPlanning.reserveFuel')} value={formatFuel(reserveFuel)} />

			{taxiFuel != null && (
				<ReportGroup header={t('fuelPlanning.taxiFuel')} value={formatFuel(taxiFuel)} />
			)}

			{extraFuel != null && (
				<ReportGroup header={t('fuelPlanning.extraFuel')} value={formatFuel(extraFuel)} />
			)}

			<ReportGroup header={t('fuelPlanning.totalFuel')} value={formatFuel(totalFuel)} />

			<ReportGroup
				header={
					pairedIsMass
						? t('fuelPlanning.totalFuelMass')
						: t('fuelPlanning.totalFuelVolume')
				}
				value={formatFuel(totalFuel, pairedUnit)}
			/>

			<CalculatorDisclaimer category="aviation" />
		</ReportSection>
	);
};

export default Report;
