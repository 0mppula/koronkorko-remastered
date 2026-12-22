import CalculatorDisclaimer from '@/components/Report/CalculatorDisclaimer';
import ReportDivider from '@/components/Report/ReportDivider';
import ReportGroup from '@/components/Report/ReportGroup';
import ReportSection from '@/components/Report/ReportSection';
import useCurrencyStore from '@/hooks/useCurrency';
import {
	formatCurrency,
	formatNumber,
	formatPercentage,
	getContributionFrequency,
	getDurationMultiplier,
} from '@/lib/utils';
import { useTranslations } from 'next-intl';
import { ReportProps } from './Calculator';

const Report = ({ report }: ReportProps) => {
	const t = useTranslations('finance');
	const { currency } = useCurrencyStore();

	const {
		startingBalance,
		contribution,
		contributionFrequency,
		interestRate,
		duration,
		durationMultiplier,
		totalContribution,
		futureValue,
		totalProfit,
		totalReturn,
		additionalContributions,
		depositting,
		contributionMultiplier,
		totalReturnPercent,
	} = report;

	return (
		<ReportSection>
			<ReportGroup
				header={t('compoundInterest.initialValue')}
				value={formatCurrency(startingBalance, currency)}
			/>

			<ReportGroup
				header={t('compoundInterest.contributions')}
				value={t(
					`options.contributionAmounts.${getContributionFrequency(contributionFrequency).id}`,
					{ amount: formatCurrency(contributionMultiplier * contribution, currency) }
				)}
			/>

			<ReportGroup
				header={t('compoundInterest.annualInterestRate')}
				value={formatPercentage(interestRate)}
			/>

			<ReportGroup
				header={t('compoundInterest.duration')}
				value={t(`options.durationValues.${getDurationMultiplier(durationMultiplier).id}`, {
					duration: formatNumber(duration, 2),
				})}
			/>

			<ReportDivider />

			<ReportGroup
				header={
					depositting
						? t('compoundInterest.totalDeposits')
						: t('compoundInterest.totalWithdrawals')
				}
				value={formatCurrency(Math.abs(additionalContributions), currency)}
			/>

			<ReportGroup
				header={t('compoundInterest.netContributions')}
				value={formatCurrency(totalContribution, currency)}
			/>

			<ReportGroup
				header={t('compoundInterest.totalInterest')}
				value={formatCurrency(totalProfit, currency)}
			/>

			<ReportGroup
				header={t('compoundInterest.endingValue')}
				value={formatCurrency(futureValue, currency)}
			/>

			<ReportGroup
				header={t('compoundInterest.totalReturnPercent')}
				value={formatPercentage(totalReturnPercent)}
			/>

			<ReportGroup
				header={t('compoundInterest.totalReturnApy')}
				value={formatPercentage(totalReturn)}
			/>

			<CalculatorDisclaimer category="finance" />
		</ReportSection>
	);
};

export default Report;
