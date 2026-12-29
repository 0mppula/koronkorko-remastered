'use client';

import CalculatorDisclaimer from '@/components/Report/CalculatorDisclaimer';
import ReportDivider from '@/components/Report/ReportDivider';
import ReportGroup from '@/components/Report/ReportGroup';
import ReportSection from '@/components/Report/ReportSection';
import useCurrencyStore from '@/hooks/useCurrency';
import { formatCurrency, formatPercentage } from '@/lib/utils';
import { MarkupReportProps } from '@/types/calculations';
import { useTranslations } from 'next-intl';

interface ReportProps {
	report: MarkupReportProps;
}

const Report = ({ report }: ReportProps) => {
	const t = useTranslations('finance');
	const { currency } = useCurrencyStore();

	const { cost, salesPrice, markup, profit } = report;
	return (
		<ReportSection>
			<ReportGroup header={t('markup.cost')} value={formatCurrency(cost, currency)} />

			<ReportGroup
				header={t('markup.salesPrice')}
				value={formatCurrency(salesPrice, currency)}
			/>

			<ReportDivider />

			<ReportGroup
				header={t('markup.markup')}
				value={isFinite(markup) ? formatPercentage(markup) : t('notAvailable')}
			/>

			<ReportGroup header={t('markup.profit')} value={formatCurrency(profit, currency)} />

			<CalculatorDisclaimer category="finance" />
		</ReportSection>
	);
};

export default Report;
