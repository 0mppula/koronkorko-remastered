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
import useUnitsStore from '@/hooks/useUnits';
import { formatBaseValue } from '@/lib/units';
import { OneRepMaxReportProps } from '@/types/calculations';

interface ReportProps {
	report: OneRepMaxReportProps;
}

const Report = ({ report }: ReportProps) => {
	const { units } = useUnitsStore();

	const { weight, reps, epley, brzycki, percentageRows } = report;

	const formatWeight = (kg: number) => formatBaseValue(kg, 'weight', units.weight);

	return (
		<ReportSection>
			<ReportGroup header="Weight Lifted" value={formatWeight(weight)} />

			<ReportGroup header="Reps" value={reps.toFixed(0)} />

			<ReportDivider />

			<ReportGroup header="Estimated 1RM (Epley)" value={formatWeight(epley)} />

			<ReportGroup header="Estimated 1RM (Brzycki)" value={formatWeight(brzycki)} />

			{reps > 10 && (
				<ReportGroup
					header="Accuracy"
					value="Above about 10 reps the formulas diverge greatly; the estimates are less reliable."
					fullWidth
				/>
			)}

			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>% of 1RM (Epley)</TableHead>
						<TableHead className="text-right">Load</TableHead>
					</TableRow>
				</TableHeader>

				<TableBody>
					{percentageRows.map(({ percentage, load }) => (
						<TableRow key={percentage}>
							<TableCell>{percentage}%</TableCell>
							<TableCell className="whitespace-nowrap text-right">
								{formatWeight(load)}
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
