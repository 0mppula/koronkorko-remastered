'use client';

import CalculatorDisclaimer from '@/components/Report/CalculatorDisclaimer';
import ReportDivider from '@/components/Report/ReportDivider';
import ReportGroup from '@/components/Report/ReportGroup';
import ReportSection from '@/components/Report/ReportSection';
import useUnitsStore from '@/hooks/useUnits';
import { formatBaseValue, formatDegrees, fromBaseUnit, unitFractionDigits } from '@/lib/units';
import { CrosswindReportProps } from '@/types/calculations';
import { useTranslations } from 'next-intl';

interface ReportProps {
	report: CrosswindReportProps;
}

const Report = ({ report }: ReportProps) => {
	const t = useTranslations('aviation');
	const { units } = useUnitsStore();

	const {
		runwayHeading,
		windDirection,
		windSpeed,
		gustSpeed,
		crosswind,
		headwind,
		gustCrosswind,
		gustHeadwind,
	} = report;

	// Signs come from the displayed value, so a value shown as 0.0 has no side and is a headwind.
	const toDisplayed = (baseValue: number) =>
		Number(fromBaseUnit(baseValue, 'speed', units.speed).toFixed(unitFractionDigits.speed));

	const formatSpeed = (baseValue: number) => formatBaseValue(baseValue, 'speed', units.speed);

	const formatCrosswind = (baseValue: number) => {
		const displayed = toDisplayed(baseValue);
		const speed = formatSpeed(Math.abs(baseValue));

		if (displayed > 0) return t('crosswind.crosswindFromRight', { speed });
		if (displayed < 0) return t('crosswind.crosswindFromLeft', { speed });

		return speed;
	};

	const isTailwind = (baseValue: number) => toDisplayed(baseValue) < 0;

	const hasGust = gustSpeed !== undefined && gustSpeed !== null;

	const direction = formatDegrees(windDirection, { heading: true });
	const speed = formatSpeed(windSpeed);

	return (
		<ReportSection>
			<ReportGroup
				header={t('crosswind.runwayHeading')}
				value={formatDegrees(runwayHeading, { heading: true })}
			/>

			<ReportGroup
				header={t('crosswind.wind')}
				value={
					hasGust
						? t('crosswind.windGustValue', {
								direction,
								speed,
								gust: formatSpeed(gustSpeed),
							})
						: t('crosswind.windValue', { direction, speed })
				}
			/>

			<ReportDivider />

			<ReportGroup header={t('crosswind.crosswind')} value={formatCrosswind(crosswind)} />

			<ReportGroup
				header={isTailwind(headwind) ? t('crosswind.tailwind') : t('crosswind.headwind')}
				value={formatSpeed(Math.abs(headwind))}
			/>

			{hasGust && gustCrosswind !== undefined && gustHeadwind !== undefined && (
				<>
					<ReportGroup
						header={t('crosswind.gustCrosswind')}
						value={formatCrosswind(gustCrosswind)}
					/>

					<ReportGroup
						header={
							isTailwind(gustHeadwind)
								? t('crosswind.gustTailwind')
								: t('crosswind.gustHeadwind')
						}
						value={formatSpeed(Math.abs(gustHeadwind))}
					/>
				</>
			)}

			<CalculatorDisclaimer category="aviation" />
		</ReportSection>
	);
};

export default Report;
