'use client';

import CalculatorDisclaimer from '@/components/Report/CalculatorDisclaimer';
import ReportDivider from '@/components/Report/ReportDivider';
import ReportGroup from '@/components/Report/ReportGroup';
import ReportSection from '@/components/Report/ReportSection';
import useUnitsStore from '@/hooks/useUnits';
import { FOOT_IN_METRES, formatBaseValue, NAUTICAL_MILE_IN_METRES } from '@/lib/units';
import { formatMinutesSeconds } from '@/lib/utils';
import { TurnPerformanceReportProps } from '@/types/calculations';
import { useTranslations } from 'next-intl';

interface ReportProps {
	report: TurnPerformanceReportProps;
}

const Report = ({ report }: ReportProps) => {
	const t = useTranslations('aviation');
	const { units } = useUnitsStore();

	const {
		trueAirspeed,
		bankAngle,
		stallSpeed,
		rateOfTurn,
		turnRadius,
		loadFactor,
		fullTurnTime,
		standardRateBankAngle,
		stallSpeedInTurn,
	} = report;

	const formatSpeed = (baseValue: number) => formatBaseValue(baseValue, 'speed', units.speed);
	const radiusInNauticalMiles = (turnRadius * FOOT_IN_METRES) / NAUTICAL_MILE_IN_METRES;

	return (
		<ReportSection>
			<ReportGroup
				header={t('turnPerformance.trueAirspeed')}
				value={formatSpeed(trueAirspeed)}
			/>

			<ReportGroup
				header={t('turnPerformance.bankAngle')}
				value={`${Number(bankAngle.toFixed(2))}°`}
			/>

			{stallSpeed != null && (
				<ReportGroup
					header={t('turnPerformance.stallSpeed')}
					value={formatSpeed(stallSpeed)}
				/>
			)}

			<ReportDivider />

			<ReportGroup
				header={t('turnPerformance.rateOfTurn')}
				value={`${rateOfTurn.toFixed(2)}°/s`}
			/>

			<ReportGroup
				header={t('turnPerformance.turnRadius')}
				value={`${formatBaseValue(turnRadius, 'altitude', units.altitude)} (${formatBaseValue(radiusInNauticalMiles, 'distance', units.distance)})`}
			/>

			<ReportGroup
				header={t('turnPerformance.loadFactor')}
				value={`${loadFactor.toFixed(2)} G`}
			/>

			<ReportGroup
				header={t('turnPerformance.timeFor360')}
				value={formatMinutesSeconds(fullTurnTime)}
			/>

			<ReportGroup
				header={t('turnPerformance.standardRateBankAngle')}
				value={`${standardRateBankAngle.toFixed(1)}°`}
			/>

			{stallSpeedInTurn !== null && (
				<ReportGroup
					header={t('turnPerformance.stallSpeedInTurn')}
					value={formatSpeed(stallSpeedInTurn)}
				/>
			)}

			<CalculatorDisclaimer category="aviation" />
		</ReportSection>
	);
};

export default Report;
