'use client';

import CalculatorDisclaimer from '@/components/Report/CalculatorDisclaimer';
import ReportDivider from '@/components/Report/ReportDivider';
import ReportGroup from '@/components/Report/ReportGroup';
import ReportSection from '@/components/Report/ReportSection';
import { windTypes } from '@/constants/data';
import useUnitsStore from '@/hooks/useUnits';
import { formatBaseValue } from '@/lib/units';
import { formatHoursMinutes } from '@/lib/utils';
import { GlideDistanceReportProps } from '@/types/calculations';
import { useTranslations } from 'next-intl';

interface ReportProps {
	report: GlideDistanceReportProps;
}

const Report = ({ report }: ReportProps) => {
	const t = useTranslations('aviation');
	const { units } = useUnitsStore();

	const {
		altitude,
		terrainElevation,
		glideRatio,
		glideTrueAirspeed,
		windSpeed,
		windType,
		height,
		glideDistance,
		groundspeed,
		glideTime,
		descentRate,
	} = report;

	const formatAltitude = (baseValue: number) =>
		formatBaseValue(baseValue, 'altitude', units.altitude);
	const formatSpeed = (baseValue: number) => formatBaseValue(baseValue, 'speed', units.speed);
	const windTypeOption = windTypes.find((type) => type.value === windType);

	return (
		<ReportSection>
			<ReportGroup header={t('glideDistance.altitude')} value={formatAltitude(altitude)} />

			<ReportGroup
				header={t('glideDistance.terrainElevation')}
				value={formatAltitude(terrainElevation)}
			/>

			<ReportGroup
				header={t('glideDistance.glideRatio')}
				value={`${Number(glideRatio.toFixed(2))}:1`}
			/>

			{glideTrueAirspeed != null && (
				<ReportGroup
					header={t('glideDistance.glideTrueAirspeed')}
					value={formatSpeed(glideTrueAirspeed)}
				/>
			)}

			{windSpeed != null && windSpeed > 0 && windTypeOption && (
				<ReportGroup
					// The option label can be shorter than the name of the wind ("Frente").
					header={t(`crosswind.${windTypeOption.value}`)}
					value={formatSpeed(windSpeed)}
				/>
			)}

			<ReportDivider />

			<ReportGroup
				header={t('glideDistance.heightAboveTerrain')}
				value={formatAltitude(height)}
			/>

			<ReportGroup
				header={t('glideDistance.glideDistance')}
				value={formatBaseValue(glideDistance, 'distance', units.distance)}
			/>

			{groundspeed !== null && (
				<ReportGroup
					header={t('glideDistance.groundspeed')}
					value={formatSpeed(groundspeed)}
				/>
			)}

			{glideTime !== null && (
				<ReportGroup
					header={t('glideDistance.glideTime')}
					value={formatHoursMinutes(glideTime)}
				/>
			)}

			{descentRate !== null && (
				<ReportGroup
					header={t('glideDistance.descentRate')}
					value={formatBaseValue(descentRate, 'verticalSpeed', units.verticalSpeed)}
				/>
			)}

			<CalculatorDisclaimer category="aviation" />
		</ReportSection>
	);
};

export default Report;
