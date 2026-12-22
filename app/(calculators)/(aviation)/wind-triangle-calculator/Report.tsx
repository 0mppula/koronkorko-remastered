'use client';

import CalculatorDisclaimer from '@/components/Report/CalculatorDisclaimer';
import ReportDivider from '@/components/Report/ReportDivider';
import ReportGroup from '@/components/Report/ReportGroup';
import ReportSection from '@/components/Report/ReportSection';
import useUnitsStore from '@/hooks/useUnits';
import { formatBaseValue, formatDegrees } from '@/lib/units';
import { WindTriangleReportProps } from '@/types/calculations';
import { useTranslations } from 'next-intl';

interface ReportProps {
	report: WindTriangleReportProps;
}

const Report = ({ report }: ReportProps) => {
	const t = useTranslations('aviation');
	const { units } = useUnitsStore();

	const {
		trueCourse,
		trueAirspeed,
		windDirection,
		windSpeed,
		windCorrectionAngle,
		trueHeading,
		groundspeed,
	} = report;

	const formatSpeed = (baseValue: number) => formatBaseValue(baseValue, 'speed', units.speed);

	// The side comes from the displayed whole degrees, so 000° has no side.
	const angle = formatDegrees(windCorrectionAngle);
	const formattedCorrection =
		Math.round(Math.abs(windCorrectionAngle)) === 0
			? angle
			: windCorrectionAngle > 0
				? t('windTriangle.correctionRight', { angle })
				: t('windTriangle.correctionLeft', { angle });

	return (
		<ReportSection>
			<ReportGroup
				header={t('windTriangle.trueCourse')}
				value={formatDegrees(trueCourse, { heading: true })}
			/>

			<ReportGroup
				header={t('windTriangle.trueAirspeed')}
				value={formatSpeed(trueAirspeed)}
			/>

			<ReportGroup
				header={t('windTriangle.wind')}
				value={t('windTriangle.windValue', {
					direction: formatDegrees(windDirection, { heading: true }),
					speed: formatSpeed(windSpeed),
				})}
			/>

			<ReportDivider />

			<ReportGroup
				header={t('windTriangle.windCorrectionAngle')}
				value={formattedCorrection}
			/>

			<ReportGroup
				header={t('windTriangle.trueHeading')}
				value={formatDegrees(trueHeading, { heading: true })}
			/>

			<ReportGroup header={t('windTriangle.groundspeed')} value={formatSpeed(groundspeed)} />

			<CalculatorDisclaimer category="aviation" />
		</ReportSection>
	);
};

export default Report;
