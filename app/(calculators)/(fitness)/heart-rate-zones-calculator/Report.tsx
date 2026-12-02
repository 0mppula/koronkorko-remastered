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

interface ReportProps {
	report: HeartRateZonesReportProps;
}

const Report = ({ report }: ReportProps) => {
	const { age, restingHeartRate, maxHeartRateUsed, isMaxHeartRateMeasured, method, zones } =
		report;

	return (
		<ReportSection>
			<ReportGroup header="Age" value={age.toFixed(0)} />

			{restingHeartRate != null && (
				<ReportGroup
					header="Resting Heart Rate"
					value={formatHeartRate(restingHeartRate)}
				/>
			)}

			<ReportDivider />

			<ReportGroup
				header={`Maximum Heart Rate (${isMaxHeartRateMeasured ? 'measured' : 'estimated'})`}
				value={formatHeartRate(maxHeartRateUsed)}
			/>

			<ReportGroup
				header="Method"
				value={
					method === 'heartRateReserve'
						? 'Heart rate reserve (Karvonen)'
						: 'Percentage of maximum heart rate'
				}
			/>

			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>Zone</TableHead>
						<TableHead>%</TableHead>
						<TableHead className="text-right">Heart Rate Range</TableHead>
					</TableRow>
				</TableHeader>

				<TableBody>
					{zones.map(({ zone, minPercent, maxPercent, low, high }) => (
						<TableRow key={zone}>
							<TableCell className="whitespace-nowrap">Zone {zone}</TableCell>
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
