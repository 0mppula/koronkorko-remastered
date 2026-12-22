'use client';

import CalculatorDisclaimer from '@/components/Report/CalculatorDisclaimer';
import ReportDivider from '@/components/Report/ReportDivider';
import ReportGroup from '@/components/Report/ReportGroup';
import ReportSection from '@/components/Report/ReportSection';
import useCurrencyStore from '@/hooks/useCurrency';
import { formatCurrency, formatNumber, formatPercentage } from '@/lib/utils';
import { LiquidationPriceReportProps } from '@/types/calculations';
import { useTranslations } from 'next-intl';

interface ReportProps {
	report: LiquidationPriceReportProps;
}

const Report = ({ report }: ReportProps) => {
	const t = useTranslations('finance');
	const { currency } = useCurrencyStore();

	const { entryPrice, leverageRatio, liquidationPrice, priceChangePercent } = report;
	return (
		<ReportSection>
			<ReportGroup
				header={t('liquidationPrice.entryPrice')}
				value={formatCurrency(entryPrice, currency)}
			/>

			<ReportGroup
				header={t('liquidationPrice.leverageRatio')}
				value={`${formatNumber(leverageRatio, 2)}`}
			/>

			<ReportDivider />

			<ReportGroup
				header={t('liquidationPrice.liquidationPrice')}
				value={formatCurrency(liquidationPrice, currency)}
			/>

			<ReportGroup
				header={t('liquidationPrice.priceChangePercent')}
				value={
					isFinite(priceChangePercent)
						? formatPercentage(priceChangePercent)
						: t('notAvailable')
				}
			/>

			<CalculatorDisclaimer category="finance" />
		</ReportSection>
	);
};

export default Report;
