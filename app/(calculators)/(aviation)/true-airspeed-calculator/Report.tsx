'use client';

import CalculatorDisclaimer from '@/components/Report/CalculatorDisclaimer';
import ReportDivider from '@/components/Report/ReportDivider';
import ReportGroup from '@/components/Report/ReportGroup';
import ReportSection from '@/components/Report/ReportSection';
import useUnitsStore from '@/hooks/useUnits';
import { ISA_TROPOPAUSE_ALTITUDE_M } from '@/lib/calculatorFns/aviation';
import { formatBaseValue, toBaseUnit } from '@/lib/units';
import { TrueAirspeedReportProps } from '@/types/calculations';
import { useTranslations } from 'next-intl';

interface ReportProps {
	report: TrueAirspeedReportProps;
}

const Report = ({ report }: ReportProps) => {
	const t = useTranslations('aviation');
	const { units } = useUnitsStore();

	const {
		calibratedAirspeed,
		pressureAltitude,
		outsideAirTemperature,
		mach,
		trueAirspeed,
		densityAltitude,
	} = report;

	const formatSpeed = (baseValue: number) => formatBaseValue(baseValue, 'speed', units.speed);
	const formatAltitude = (baseValue: number) =>
		formatBaseValue(baseValue, 'altitude', units.altitude);

	const tropopause = toBaseUnit(ISA_TROPOPAUSE_ALTITUDE_M, 'altitude', 'm');

	return (
		<ReportSection>
			<ReportGroup
				header={t('trueAirspeed.calibratedAirspeed')}
				value={formatSpeed(calibratedAirspeed)}
			/>

			<ReportGroup
				header={t('trueAirspeed.pressureAltitude')}
				value={formatAltitude(pressureAltitude)}
			/>

			<ReportGroup
				header={t('trueAirspeed.outsideAirTemperature')}
				value={formatBaseValue(outsideAirTemperature, 'temperature', units.temperature)}
			/>

			<ReportDivider />

			<ReportGroup
				header={t('trueAirspeed.trueAirspeed')}
				value={formatSpeed(trueAirspeed)}
			/>

			<ReportGroup header={t('trueAirspeed.machNumber')} value={mach.toFixed(3)} />

			<ReportGroup
				header={t('trueAirspeed.densityAltitude')}
				value={
					densityAltitude === null
						? t('trueAirspeed.aboveNotCalculated', {
								altitude: formatAltitude(tropopause),
							})
						: formatAltitude(densityAltitude)
				}
			/>

			<CalculatorDisclaimer category="aviation" />
		</ReportSection>
	);
};

export default Report;
