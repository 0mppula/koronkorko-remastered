'use client';

import CalculatorDisclaimer from '@/components/Report/CalculatorDisclaimer';
import ReportDivider from '@/components/Report/ReportDivider';
import ReportGroup from '@/components/Report/ReportGroup';
import ReportSection from '@/components/Report/ReportSection';
import useCurrencyStore from '@/hooks/useCurrency';
import { formatCurrency, formatNumber, formatPercentage, getCurrencySymbol } from '@/lib/utils';
import { BreakEvenPointReportProps } from '@/types/calculations';
import { useTranslations } from 'next-intl';

interface ReportProps {
	report: BreakEvenPointReportProps;
}

const Report = ({ report }: ReportProps) => {
	const t = useTranslations('finance');
	const { currency } = useCurrencyStore();

	const {
		fixedCosts,
		pricePerUnit,
		variableCostPerUnit,
		breakEvenPointMoney,
		breakEvenPointUnits,
		contributionMarginMoney,
		contributionMarginPercent,
	} = report;

	return (
		<ReportSection>
			<ReportGroup
				header={t('breakEvenPoint.fixedCosts')}
				value={formatCurrency(fixedCosts, currency)}
			/>

			<ReportGroup
				header={t('breakEvenPoint.variableCostPerUnit')}
				value={formatCurrency(variableCostPerUnit, currency)}
			/>

			<ReportGroup
				fullWidth
				header={t('breakEvenPoint.pricePerUnit')}
				value={formatCurrency(pricePerUnit, currency)}
			/>

			<ReportDivider />

			<ReportGroup
				header={t('breakEvenPoint.contributionMarginPercent')}
				value={formatPercentage(contributionMarginPercent)}
			/>

			<ReportGroup
				header={t('breakEvenPoint.contributionMarginAmount', {
					symbol: getCurrencySymbol(currency),
				})}
				value={formatCurrency(contributionMarginMoney, currency)}
			/>

			<ReportGroup
				header={t('breakEvenPoint.breakEvenPointUnits')}
				value={
					isFinite(breakEvenPointUnits)
						? formatNumber(breakEvenPointUnits, 2)
						: t('notAvailable')
				}
			/>

			<ReportGroup
				header={t('breakEvenPoint.breakEvenPointRevenue')}
				value={
					isFinite(breakEvenPointUnits)
						? formatCurrency(breakEvenPointMoney, currency)
						: t('notAvailable')
				}
			/>

			<CalculatorDisclaimer category="finance" />
		</ReportSection>
	);
};

export default Report;
