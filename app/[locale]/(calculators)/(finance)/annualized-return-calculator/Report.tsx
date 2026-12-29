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
	getDurationMultiplier,
} from '@/lib/utils';
import { AnnualizedReturnReportProps } from '@/types/calculations';
import { useTranslations } from 'next-intl';

interface ReportProps {
	report: AnnualizedReturnReportProps;
}

const Report = ({ report }: ReportProps) => {
	const t = useTranslations('finance');
	const { currency } = useCurrencyStore();

	const {
		startingBalance,
		endingBalance,
		duration,
		durationMultiplier,
		annualizedReturn,
		percentReturn,
	} = report;

	return (
		<ReportSection>
			<ReportGroup
				header={t('annualizedReturn.initialValue')}
				value={formatCurrency(startingBalance, currency)}
			/>

			<ReportGroup
				header={t('annualizedReturn.endingValue')}
				value={formatCurrency(endingBalance, currency)}
			/>

			<ReportGroup
				fullWidth
				header={t('annualizedReturn.duration')}
				value={t(`options.durationValues.${getDurationMultiplier(durationMultiplier).id}`, {
					duration: formatNumber(duration, 2),
				})}
			/>

			<ReportDivider />

			<ReportGroup
				header={t('annualizedReturn.totalReturnAmount', {
					symbol: getCurrencySymbol(currency),
				})}
				value={formatCurrency(endingBalance - startingBalance, currency)}
			/>

			<ReportGroup
				header={t('annualizedReturn.totalReturnPercent')}
				value={formatPercentage(percentReturn)}
			/>

			<ReportGroup
				header={t('annualizedReturn.annualizedReturn')}
				value={
					isFinite(annualizedReturn)
						? formatPercentage(annualizedReturn)
						: t('notAvailable')
				}
			/>

			<CalculatorDisclaimer category="finance" />
		</ReportSection>
	);
};

export default Report;
