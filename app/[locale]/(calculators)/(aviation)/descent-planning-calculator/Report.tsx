'use client';

import CalculatorDisclaimer from '@/components/Report/CalculatorDisclaimer';
import ReportDivider from '@/components/Report/ReportDivider';
import ReportGroup from '@/components/Report/ReportGroup';
import ReportSection from '@/components/Report/ReportSection';
import useUnitsStore from '@/hooks/useUnits';
import { formatBaseValue } from '@/lib/units';
import { formatHoursMinutes } from '@/lib/utils';
import { DescentPlanningReportProps } from '@/types/calculations';
import { useTranslations } from 'next-intl';

interface ReportProps {
	report: DescentPlanningReportProps;
}

const Report = ({ report }: ReportProps) => {
	const t = useTranslations('aviation');
	const { units } = useUnitsStore();

	const {
		solveFor,
		descentInput,
		currentAltitude,
		targetAltitude,
		groundspeed,
		distance,
		verticalSpeed,
		descentAngle,
		descentTime,
		gradientPercent,
		gradientFeetPerNm,
	} = report;

	const isTopOfDescent = solveFor === 'topOfDescent';
	const formatAltitude = (baseValue: number) =>
		formatBaseValue(baseValue, 'altitude', units.altitude);
	const formattedDistance = formatBaseValue(distance, 'distance', units.distance);
	const formattedVerticalSpeed = formatBaseValue(
		verticalSpeed,
		'verticalSpeed',
		units.verticalSpeed
	);
	const formattedGradientFeetPerNm = new Intl.NumberFormat('en-US', {
		maximumFractionDigits: 0,
	}).format(gradientFeetPerNm);

	return (
		<ReportSection>
			<ReportGroup
				header={t('descentPlanning.currentAltitude')}
				value={formatAltitude(currentAltitude)}
			/>

			<ReportGroup
				header={t('descentPlanning.targetAltitude')}
				value={formatAltitude(targetAltitude)}
			/>

			<ReportGroup
				header={t('descentPlanning.groundspeed')}
				value={formatBaseValue(groundspeed, 'speed', units.speed)}
			/>

			{isTopOfDescent && descentInput === 'verticalSpeed' && (
				<ReportGroup
					header={t('descentPlanning.verticalSpeed')}
					value={formattedVerticalSpeed}
				/>
			)}

			{isTopOfDescent && descentInput === 'angle' && (
				<ReportGroup
					header={t('descentPlanning.descentAngle')}
					value={`${Number(descentAngle.toFixed(2))}°`}
				/>
			)}

			{!isTopOfDescent && (
				<ReportGroup header={t('descentPlanning.distance')} value={formattedDistance} />
			)}

			<ReportDivider />

			{isTopOfDescent ? (
				<ReportGroup
					header={t('descentPlanning.topOfDescent')}
					value={t('descentPlanning.startDescentBefore', { distance: formattedDistance })}
				/>
			) : (
				<ReportGroup
					header={t('descentPlanning.requiredVerticalSpeed')}
					value={formattedVerticalSpeed}
				/>
			)}

			{isTopOfDescent && descentInput === 'angle' && (
				<ReportGroup
					header={t('descentPlanning.verticalSpeed')}
					value={formattedVerticalSpeed}
				/>
			)}

			<ReportGroup
				header={t('descentPlanning.timeToDescend')}
				value={formatHoursMinutes(descentTime)}
			/>

			<ReportGroup
				header={t('descentPlanning.descentGradient')}
				value={`${gradientPercent.toFixed(2)} % (${formattedGradientFeetPerNm} ft/NM, ${descentAngle.toFixed(2)}°)`}
			/>

			<CalculatorDisclaimer category="aviation" />
		</ReportSection>
	);
};

export default Report;
