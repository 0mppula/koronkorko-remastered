'use client';

import CalculatorDisclaimer from '@/components/Report/CalculatorDisclaimer';
import ReportDivider from '@/components/Report/ReportDivider';
import ReportGroup from '@/components/Report/ReportGroup';
import ReportSection from '@/components/Report/ReportSection';
import useCurrencyStore from '@/hooks/useCurrency';
import { formatCurrency, formatNumber, formatPercentage, getDurationMultiplier } from '@/lib/utils';
import { PresentValueReportProps } from '@/types/calculations';
import { useTranslations } from 'next-intl';

interface ReportProps {
	report: PresentValueReportProps;
}

const Report = ({ report }: ReportProps) => {
	const t = useTranslations('finance');
	const { currency } = useCurrencyStore();

	const { startingBalance, discountRate, duration, durationMultiplier, presentValue } = report;

	return (
		<ReportSection>
			<ReportGroup
				header={t('presentValue.futureValue')}
				value={formatCurrency(startingBalance, currency)}
			/>

			<ReportGroup
				header={t('presentValue.discountRate')}
				value={formatPercentage(discountRate)}
			/>

			<ReportGroup
				fullWidth
				header={t('presentValue.duration')}
				value={t(`options.durationValues.${getDurationMultiplier(durationMultiplier).id}`, {
					duration: formatNumber(duration, 2),
				})}
			/>

			<ReportDivider />

			<ReportGroup
				header={t('presentValue.presentValue')}
				value={formatCurrency(presentValue, currency)}
			/>

			<ReportGroup
				header={t('presentValue.totalInterest')}
				value={formatCurrency(startingBalance - presentValue, currency)}
			/>

			<CalculatorDisclaimer category="finance" />
		</ReportSection>
	);
};

export default Report;
