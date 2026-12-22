'use client';

import CalculatorDisclaimer from '@/components/Report/CalculatorDisclaimer';
import ReportDivider from '@/components/Report/ReportDivider';
import ReportGroup from '@/components/Report/ReportGroup';
import ReportSection from '@/components/Report/ReportSection';
import useUnitsStore from '@/hooks/useUnits';
import { formatBaseValue, formatUnsignedTemperatureDifference } from '@/lib/units';
import { CloudBaseReportProps } from '@/types/calculations';
import { useTranslations } from 'next-intl';

interface ReportProps {
	report: CloudBaseReportProps;
}

const Report = ({ report }: ReportProps) => {
	const t = useTranslations('aviation');
	const { units } = useUnitsStore();

	const { temperature, dewPoint, elevation, spread, cloudBaseAgl, cloudBaseMsl } = report;

	const formatAltitude = (baseValue: number) =>
		formatBaseValue(baseValue, 'altitude', units.altitude);
	const formatTemperature = (baseValue: number) =>
		formatBaseValue(baseValue, 'temperature', units.temperature);

	return (
		<ReportSection>
			<ReportGroup
				header={t('cloudBase.temperature')}
				value={formatTemperature(temperature)}
			/>

			<ReportGroup header={t('cloudBase.dewPoint')} value={formatTemperature(dewPoint)} />

			{elevation != null && (
				<ReportGroup
					header={t('cloudBase.fieldElevation')}
					value={formatAltitude(elevation)}
				/>
			)}

			<ReportDivider />

			<ReportGroup
				header={t('cloudBase.spread')}
				value={formatUnsignedTemperatureDifference(spread, units.temperature)}
			/>

			<ReportGroup
				header={t('cloudBase.cloudBaseAgl')}
				value={formatAltitude(cloudBaseAgl)}
			/>

			{cloudBaseMsl !== null && (
				<ReportGroup
					header={t('cloudBase.cloudBaseMsl')}
					value={formatAltitude(cloudBaseMsl)}
				/>
			)}

			<CalculatorDisclaimer category="aviation" />
		</ReportSection>
	);
};

export default Report;
