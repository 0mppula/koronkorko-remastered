'use client';

import CalculatorDisclaimer from '@/components/Report/CalculatorDisclaimer';
import ReportDivider from '@/components/Report/ReportDivider';
import ReportGroup from '@/components/Report/ReportGroup';
import ReportSection from '@/components/Report/ReportSection';
import useUnitsStore from '@/hooks/useUnits';
import { formatBaseValue } from '@/lib/units';
import { formatCalories, formatHoursMinutes, getFitnessActivity } from '@/lib/utils';
import { CaloriesBurnedReportProps } from '@/types/calculations';

interface ReportProps {
	report: CaloriesBurnedReportProps;
}

const Report = ({ report }: ReportProps) => {
	const { units } = useUnitsStore();

	const { activity, bodyWeight, duration, met, calories } = report;
	const { label, compendiumCode } = getFitnessActivity(activity);

	return (
		<ReportSection>
			<ReportGroup header="Activity" value={label} fullWidth />

			<ReportGroup header="MET" value={`${met.toFixed(1)} MET, code ${compendiumCode}`} />

			<ReportGroup
				header="Body Weight"
				value={formatBaseValue(bodyWeight, 'weight', units.weight)}
			/>

			<ReportGroup header="Duration" value={formatHoursMinutes(duration)} />

			<ReportDivider />

			<ReportGroup header="Calories Burned" value={formatCalories(calories)} />

			<CalculatorDisclaimer category="fitness" />
		</ReportSection>
	);
};

export default Report;
