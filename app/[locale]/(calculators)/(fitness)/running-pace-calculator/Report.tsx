'use client';

import CalculatorDisclaimer from '@/components/Report/CalculatorDisclaimer';
import ReportDivider from '@/components/Report/ReportDivider';
import ReportGroup from '@/components/Report/ReportGroup';
import ReportSection from '@/components/Report/ReportSection';
import useUnitsStore from '@/hooks/useUnits';
import { formatBaseValue, fromBaseUnit, UnitValue } from '@/lib/units';
import { formatHoursMinutesSeconds, formatMinutesSeconds } from '@/lib/utils';
import { RunningPaceReportProps } from '@/types/calculations';
import { useTranslations } from 'next-intl';

interface ReportProps {
	report: RunningPaceReportProps;
}

const paceDistanceSymbols: Record<UnitValue<'pace'>, string> = { minkm: 'km', minmi: 'mi' };

const Report = ({ report }: ReportProps) => {
	const t = useTranslations('fitness');
	const { units } = useUnitsStore();

	const { solveFor, distance, time, pace } = report;

	const paceSeconds = fromBaseUnit(pace, 'pace', units.pace) * 60;

	const groups = [
		{
			field: 'distance',
			header: t('runningPace.distance'),
			value: formatBaseValue(distance, 'runningDistance', units.runningDistance),
		},
		{ field: 'time', header: t('runningPace.time'), value: formatHoursMinutesSeconds(time) },
		{
			field: 'pace',
			header: t('runningPace.pace'),
			value: `${formatMinutesSeconds(paceSeconds)} /${paceDistanceSymbols[units.pace]}`,
		},
	];

	const solved = groups.find((group) => group.field === solveFor);

	return (
		<ReportSection>
			{groups
				.filter((group) => group !== solved)
				.map(({ field, header, value }) => (
					<ReportGroup key={field} header={header} value={value} />
				))}

			<ReportDivider />

			{solved && <ReportGroup header={solved.header} value={solved.value} />}

			<CalculatorDisclaimer category="fitness" />
		</ReportSection>
	);
};

export default Report;
