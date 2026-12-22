'use client';

import CalculatorDisclaimer from '@/components/Report/CalculatorDisclaimer';
import ReportDivider from '@/components/Report/ReportDivider';
import ReportGroup from '@/components/Report/ReportGroup';
import ReportSection from '@/components/Report/ReportSection';
import useCurrencyStore from '@/hooks/useCurrency';
import { formatCurrency, formatNumber } from '@/lib/utils';
import { PriceToEarningsRatioReportProps } from '@/types/calculations';
import { useTranslations } from 'next-intl';

interface ReportProps {
	report: PriceToEarningsRatioReportProps;
}

const Report = ({ report }: ReportProps) => {
	const t = useTranslations('finance');
	const { currency } = useCurrencyStore();

	const { sharePrice, earningsPerShare, peRatio } = report;

	return (
		<ReportSection>
			<ReportGroup
				header={t('priceToEarningsRatio.sharePrice')}
				value={formatCurrency(sharePrice, currency)}
			/>

			<ReportGroup
				header={t('priceToEarningsRatio.earningsPerShare')}
				value={formatCurrency(earningsPerShare, currency)}
			/>

			<ReportDivider />

			<ReportGroup
				header={t('priceToEarningsRatio.peRatio')}
				value={isFinite(peRatio) ? formatNumber(peRatio, 0) : t('notAvailable')}
			/>

			<CalculatorDisclaimer category="finance" />
		</ReportSection>
	);
};

export default Report;
