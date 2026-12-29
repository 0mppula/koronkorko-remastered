'use client';

import CalculatorDisclaimer from '@/components/Report/CalculatorDisclaimer';
import ReportDivider from '@/components/Report/ReportDivider';
import ReportGroup from '@/components/Report/ReportGroup';
import ReportSection from '@/components/Report/ReportSection';
import useUnitsStore from '@/hooks/useUnits';
import { formatBaseValue } from '@/lib/units';
import { formatCalories, formatHoursMinutes, getFitnessActivity } from '@/lib/utils';
import { CaloriesBurnedReportProps } from '@/types/calculations';
import { useTranslations } from 'next-intl';

interface ReportProps {
	report: CaloriesBurnedReportProps;
}

const Report = ({ report }: ReportProps) => {
	const t = useTranslations('fitness');
	const { units } = useUnitsStore();

	const { activity, bodyWeight, duration, met, calories } = report;
	const { compendiumCode } = getFitnessActivity(activity);

	return (
		<ReportSection>
			<ReportGroup
				header={t('caloriesBurned.activity')}
				value={t(`options.fitnessActivities.${activity}`)}
				fullWidth
			/>

			<ReportGroup
				header={t('caloriesBurned.met')}
				value={t('caloriesBurned.metValue', { met: met.toFixed(1), code: compendiumCode })}
			/>

			<ReportGroup
				header={t('caloriesBurned.bodyWeight')}
				value={formatBaseValue(bodyWeight, 'weight', units.weight)}
			/>

			<ReportGroup
				header={t('caloriesBurned.duration')}
				value={formatHoursMinutes(duration)}
			/>

			<ReportDivider />

			<ReportGroup
				header={t('caloriesBurned.caloriesBurned')}
				value={formatCalories(calories)}
			/>

			<CalculatorDisclaimer category="fitness" />
		</ReportSection>
	);
};

export default Report;
