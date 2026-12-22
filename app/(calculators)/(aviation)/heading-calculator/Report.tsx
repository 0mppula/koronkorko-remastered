import CalculatorDisclaimer from '@/components/Report/CalculatorDisclaimer';
import ReportDivider from '@/components/Report/ReportDivider';
import ReportGroup from '@/components/Report/ReportGroup';
import ReportSection from '@/components/Report/ReportSection';
import { formatDegrees, formatSignedDegrees, formatVariation } from '@/lib/units';
import { HeadingReportProps } from '@/types/calculations';
import { useTranslations } from 'next-intl';

interface ReportProps {
	report: HeadingReportProps;
}

const Report = ({ report }: ReportProps) => {
	const t = useTranslations('aviation');

	const {
		trueHeading,
		variation,
		variationDirection,
		deviationCorrection,
		magneticHeading,
		compassHeading,
	} = report;

	return (
		<ReportSection>
			<ReportGroup
				header={t('heading.trueHeading')}
				value={formatDegrees(trueHeading, { heading: true })}
			/>

			<ReportGroup
				header={t('heading.variation')}
				value={formatVariation(variation, variationDirection)}
			/>

			{deviationCorrection != null && (
				<ReportGroup
					header={t('heading.deviationCorrection')}
					value={formatSignedDegrees(deviationCorrection)}
				/>
			)}

			<ReportDivider />

			<ReportGroup
				header={t('heading.magneticHeading')}
				value={formatDegrees(magneticHeading, { heading: true })}
			/>

			<ReportGroup
				header={t('heading.compassHeading')}
				value={
					compassHeading === null
						? t('heading.notCalculatedNoDeviation')
						: formatDegrees(compassHeading, { heading: true })
				}
			/>

			<CalculatorDisclaimer category="aviation" />
		</ReportSection>
	);
};

export default Report;
