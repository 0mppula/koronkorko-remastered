'use client';

import CalculatorDisclaimer from '@/components/Report/CalculatorDisclaimer';
import ReportRows from '@/components/Report/ReportRows';
import ReportSection from '@/components/Report/ReportSection';
import { getPercentageRows } from '@/lib/reportRows/everyday';
import { PercentageReportProps } from '@/types/calculations';
import { useTranslations } from 'next-intl';

interface ReportProps {
	report: PercentageReportProps;
}

const Report = ({ report }: ReportProps) => {
	const t = useTranslations('everyday');

	return (
		<ReportSection>
			<ReportRows rows={getPercentageRows(report, { t })} />

			<CalculatorDisclaimer category="everyday" />
		</ReportSection>
	);
};

export default Report;
