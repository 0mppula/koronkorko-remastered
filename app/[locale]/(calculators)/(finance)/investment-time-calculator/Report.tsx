'use client';

import CalculatorDisclaimer from '@/components/Report/CalculatorDisclaimer';
import ReportDivider from '@/components/Report/ReportDivider';
import ReportGroup from '@/components/Report/ReportGroup';
import ReportSection from '@/components/Report/ReportSection';
import useCurrencyStore from '@/hooks/useCurrency';
import { formatCurrency, formatNumber, formatPercentage } from '@/lib/utils';
import { InvestmentTimeReportProps } from '@/types/calculations';
import { useTranslations } from 'next-intl';

interface ReportProps {
	report: InvestmentTimeReportProps;
}

const Report = ({ report }: ReportProps) => {
	const t = useTranslations('finance');
	const { currency } = useCurrencyStore();

	const {
		startingBalance,
		endingBalance,
		annualInterestRate,
		yearsRequired,
		monthsRequired,
		daysRequired,
	} = report;

	return (
		<ReportSection>
			<ReportGroup
				header={t('investmentTime.initialValue')}
				value={formatCurrency(startingBalance, currency)}
			/>

			<ReportGroup
				header={t('investmentTime.endingValue')}
				value={formatCurrency(endingBalance, currency)}
			/>

			<ReportGroup
				header={t('investmentTime.annualInterestRate')}
				value={formatPercentage(annualInterestRate)}
			/>

			<ReportDivider />

			<ReportGroup
				header={t('investmentTime.totalInterest')}
				value={formatCurrency(endingBalance - startingBalance, currency)}
			/>

			<ReportGroup
				header={t('investmentTime.yearsRequired')}
				value={isFinite(yearsRequired) ? formatNumber(yearsRequired, 2) : t('notAvailable')}
			/>

			<ReportGroup
				header={t('investmentTime.monthsRequired')}
				value={
					isFinite(yearsRequired) ? formatNumber(monthsRequired, 2) : t('notAvailable')
				}
			/>

			<ReportGroup
				header={t('investmentTime.daysRequired')}
				value={isFinite(yearsRequired) ? formatNumber(daysRequired, 2) : t('notAvailable')}
			/>

			<CalculatorDisclaimer category="finance" />
		</ReportSection>
	);
};

export default Report;
