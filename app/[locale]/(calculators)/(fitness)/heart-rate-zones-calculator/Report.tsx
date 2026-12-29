'use client';

import CalculatorDisclaimer from '@/components/Report/CalculatorDisclaimer';
import ReportDivider from '@/components/Report/ReportDivider';
import ReportGroup from '@/components/Report/ReportGroup';
import ReportSection from '@/components/Report/ReportSection';
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@/components/ui/table';
import { formatHeartRate, formatHeartRateRange } from '@/lib/utils';
import { HeartRateZonesReportProps } from '@/types/calculations';
import { useTranslations } from 'next-intl';

interface ReportProps {
	report: HeartRateZonesReportProps;
}

const Report = ({ report }: ReportProps) => {
	const t = useTranslations('fitness');

	const { age, restingHeartRate, maxHeartRateUsed, isMaxHeartRateMeasured, method, zones } =
		report;

	return (
		<ReportSection>
			<ReportGroup header={t('heartRateZones.age')} value={age.toFixed(0)} />

			{restingHeartRate != null && (
				<ReportGroup
					header={t('heartRateZones.restingHeartRate')}
					value={formatHeartRate(restingHeartRate)}
				/>
			)}

			<ReportDivider />

			<ReportGroup
				header={
					isMaxHeartRateMeasured
						? t('heartRateZones.maxHeartRateMeasured')
						: t('heartRateZones.maxHeartRateEstimated')
				}
				value={formatHeartRate(maxHeartRateUsed)}
			/>

			<ReportGroup
				header={t('heartRateZones.method')}
				value={t(`heartRateZones.methods.${method}`)}
			/>

			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>{t('heartRateZones.zone')}</TableHead>
						<TableHead>%</TableHead>
						<TableHead className="text-right">
							{t('heartRateZones.heartRateRange')}
						</TableHead>
					</TableRow>
				</TableHeader>

				<TableBody>
					{zones.map(({ zone, minPercent, maxPercent, low, high }) => (
						<TableRow key={zone}>
							<TableCell className="whitespace-nowrap">
								{t('heartRateZones.zoneNumber', { zone: String(zone) })}
							</TableCell>
							<TableCell className="whitespace-nowrap">
								{minPercent}–{maxPercent}%
							</TableCell>
							<TableCell className="whitespace-nowrap text-right">
								{formatHeartRateRange(low, high)}
							</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>

			<CalculatorDisclaimer category="fitness" />
		</ReportSection>
	);
};

export default Report;
