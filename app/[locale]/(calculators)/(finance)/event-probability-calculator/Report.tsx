import CalculatorDisclaimer from '@/components/Report/CalculatorDisclaimer';
import ReportDivider from '@/components/Report/ReportDivider';
import ReportGroup from '@/components/Report/ReportGroup';
import ReportSection from '@/components/Report/ReportSection';
import { formatNumber, formatPercentage } from '@/lib/utils';
import { EventProbabilityReportProps } from '@/types/calculations';
import { useTranslations } from 'next-intl';

interface ReportProps {
	report: EventProbabilityReportProps;
}

const Report = ({ report }: ReportProps) => {
	const t = useTranslations('finance');

	const {
		eventProbabilityPercent,
		eventTries,
		atLeastOnceProbabilityPercent,
		moreThanOnceProbabilityPercent,
		exactlyOnceProbabilityPercent,
		neverOccuresProbabilityPercent,
	} = report;

	return (
		<ReportSection>
			<ReportGroup
				header={t('eventProbability.eventProbability')}
				value={
					isFinite(eventProbabilityPercent)
						? formatPercentage(eventProbabilityPercent, 8)
						: t('notAvailable')
				}
			/>

			<ReportGroup
				header={t('eventProbability.totalAttempts')}
				value={formatNumber(eventTries)}
			/>

			<ReportDivider />

			<ReportGroup
				header={t('eventProbability.atLeastOnce')}
				value={
					isFinite(atLeastOnceProbabilityPercent)
						? formatPercentage(atLeastOnceProbabilityPercent, 8)
						: t('notAvailable')
				}
			/>

			<ReportGroup
				header={t('eventProbability.neverOccurs')}
				value={
					isFinite(neverOccuresProbabilityPercent)
						? formatPercentage(neverOccuresProbabilityPercent, 8)
						: t('notAvailable')
				}
			/>

			<ReportGroup
				header={t('eventProbability.moreThanOnce')}
				value={
					isFinite(moreThanOnceProbabilityPercent)
						? formatPercentage(moreThanOnceProbabilityPercent, 8)
						: t('notAvailable')
				}
			/>

			<ReportGroup
				header={t('eventProbability.exactlyOnce')}
				value={
					isFinite(exactlyOnceProbabilityPercent)
						? formatPercentage(exactlyOnceProbabilityPercent, 8)
						: t('notAvailable')
				}
			/>

			<CalculatorDisclaimer category="finance" />
		</ReportSection>
	);
};

export default Report;
