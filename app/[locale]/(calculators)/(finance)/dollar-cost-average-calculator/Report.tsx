import CalculatorDisclaimer from '@/components/Report/CalculatorDisclaimer';
import ReportDivider from '@/components/Report/ReportDivider';
import ReportGroup from '@/components/Report/ReportGroup';
import ReportSection from '@/components/Report/ReportSection';
import useCurrencyStore from '@/hooks/useCurrency';
import {
	formatCurrency,
	formatNumber,
	formatPercentage,
	getCurrencySymbol,
	getDepositFrequency,
	getDurationMultiplier,
} from '@/lib/utils';
import { useTranslations } from 'next-intl';
import { ReportProps } from './Calculator';

const Report = ({ report }: ReportProps) => {
	const t = useTranslations('finance');
	const { currency } = useCurrencyStore();

	const {
		deposit,
		depositFrequency,
		dollarCostAverage,
		duration,
		durationMultiplier,
		initialInvestment,
		interestRate,
		totalReturnPercent,
		sharePrice,
		totalInvested,
		newSharePrice,
		totalShares,
		totalReturn,
		endingValue,
		AbosluteReturnPercent,
	} = report;

	return (
		<ReportSection>
			<ReportGroup
				header={t('dollarCostAverage.initialInvestment')}
				value={formatCurrency(initialInvestment, currency)}
			/>

			<ReportGroup
				header={t('dollarCostAverage.initialSharePrice')}
				value={formatCurrency(sharePrice, currency)}
			/>

			<ReportGroup
				header={t('dollarCostAverage.deposits')}
				value={t(`options.depositAmounts.${getDepositFrequency(depositFrequency).id}`, {
					amount: formatCurrency(deposit, currency),
				})}
			/>

			<ReportGroup
				header={t('dollarCostAverage.annualInterestRate')}
				value={formatPercentage(interestRate)}
			/>

			<ReportGroup
				fullWidth
				header={t('dollarCostAverage.duration')}
				value={t(`options.durationValues.${getDurationMultiplier(durationMultiplier).id}`, {
					duration: duration.toFixed(2),
				})}
			/>

			<ReportDivider />

			<ReportGroup
				header={t('dollarCostAverage.totalInvested')}
				value={formatCurrency(totalInvested, currency)}
			/>

			<ReportGroup
				header={t('dollarCostAverage.endingValue')}
				value={formatCurrency(endingValue, currency)}
			/>

			<ReportGroup
				header={t('dollarCostAverage.totalReturnAmount', {
					symbol: getCurrencySymbol(currency),
				})}
				value={formatCurrency(totalReturn, currency)}
			/>

			<ReportGroup
				header={t('dollarCostAverage.totalReturnPercent')}
				value={formatPercentage(totalReturnPercent)}
			/>

			<ReportGroup
				header={t('dollarCostAverage.dollarCostAverage')}
				value={formatCurrency(dollarCostAverage, currency)}
			/>

			<ReportGroup
				header={t('dollarCostAverage.totalShares')}
				value={formatNumber(totalShares, 2) || '0'}
			/>

			<ReportGroup
				header={t('dollarCostAverage.endingSharePrice')}
				value={formatCurrency(newSharePrice, currency)}
			/>

			<ReportGroup
				header={t('dollarCostAverage.priceChangePercent')}
				value={formatPercentage(AbosluteReturnPercent)}
			/>

			<CalculatorDisclaimer category="finance" />
		</ReportSection>
	);
};

export default Report;
