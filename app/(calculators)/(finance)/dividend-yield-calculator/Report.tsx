'use client';

import CalculatorDisclaimer from '@/components/Report/CalculatorDisclaimer';
import ReportDivider from '@/components/Report/ReportDivider';
import ReportGroup from '@/components/Report/ReportGroup';
import ReportSection from '@/components/Report/ReportSection';
import useCurrencyStore from '@/hooks/useCurrency';
import { formatCurrency, formatPercentage, getContributionFrequency } from '@/lib/utils';
import { DividendYieldReportProps } from '@/types/calculations';
import { useTranslations } from 'next-intl';

interface ReportProps {
	report: DividendYieldReportProps;
}

const Report = ({ report }: ReportProps) => {
	const t = useTranslations('finance');
	const { currency } = useCurrencyStore();

	const {
		distributionFrequency,
		dividendAmount,
		annualizedDividend,
		dividendYieldPercent,
		sharePrice,
	} = report;

	return (
		<ReportSection>
			<ReportGroup
				header={t('dividendYield.dividendAmount')}
				value={formatCurrency(dividendAmount, currency)}
			/>

			<ReportGroup
				header={t('dividendYield.distributionFrequency')}
				value={t(
					`options.contributionFrequencies.${getContributionFrequency(distributionFrequency).id}`
				)}
			/>

			<ReportGroup
				header={t('dividendYield.sharePrice')}
				value={formatCurrency(sharePrice, currency)}
			/>

			<ReportDivider />

			<ReportGroup
				header={t('dividendYield.annualizedDividend')}
				value={formatCurrency(annualizedDividend, currency)}
			/>

			<ReportGroup
				header={t('dividendYield.dividendYieldPercent')}
				value={formatPercentage(dividendYieldPercent)}
			/>

			<CalculatorDisclaimer category="finance" />
		</ReportSection>
	);
};

export default Report;
