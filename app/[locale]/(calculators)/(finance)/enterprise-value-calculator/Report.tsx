import CalculatorDisclaimer from '@/components/Report/CalculatorDisclaimer';
import ReportDivider from '@/components/Report/ReportDivider';
import ReportGroup from '@/components/Report/ReportGroup';
import ReportSection from '@/components/Report/ReportSection';
import useCurrencyStore from '@/hooks/useCurrency';
import { formatCurrency, formatNumber } from '@/lib/utils';
import { EnterpriseValueReportProps } from '@/types/calculations';
import { useTranslations } from 'next-intl';

interface ReportProps {
	report: EnterpriseValueReportProps;
}

const Report = ({ report }: ReportProps) => {
	const t = useTranslations('finance');
	const { currency } = useCurrencyStore();

	const { sharePrice, sharesOutstanding, cash, debt, enterpriseValue, marketCap } = report;

	return (
		<ReportSection>
			<ReportGroup
				header={t('enterpriseValue.sharePrice')}
				value={formatCurrency(sharePrice, currency)}
			/>

			<ReportGroup
				header={t('enterpriseValue.sharesOutstanding')}
				value={formatNumber(sharesOutstanding)}
			/>

			<ReportGroup
				header={t('enterpriseValue.totalCash')}
				value={formatCurrency(cash, currency)}
			/>

			<ReportGroup
				header={t('enterpriseValue.totalDebt')}
				value={formatCurrency(debt, currency)}
			/>

			<ReportDivider />

			<ReportGroup
				header={t('enterpriseValue.marketCapitalization')}
				value={formatCurrency(marketCap, currency)}
			/>

			<ReportGroup
				header={t('enterpriseValue.enterpriseValue')}
				value={formatCurrency(enterpriseValue, currency)}
			/>

			<CalculatorDisclaimer category="finance" />
		</ReportSection>
	);
};

export default Report;
