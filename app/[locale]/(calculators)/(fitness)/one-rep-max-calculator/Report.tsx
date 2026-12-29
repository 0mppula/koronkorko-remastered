'use client';

import CalculatorDisclaimer from '@/components/Report/CalculatorDisclaimer';
import ReportDivider from '@/components/Report/ReportDivider';
import ReportGroup from '@/components/Report/ReportGroup';
import ReportSection from '@/components/Report/ReportSection';
import ReportValue from '@/components/Report/ReportValue';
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
import { useTranslations } from 'next-intl';

interface ReportProps {
	report: OneRepMaxReportProps;
}

const Report = ({ report }: ReportProps) => {
	const t = useTranslations('fitness');
	const { units } = useUnitsStore();

	const { weight, reps, epley, brzycki, percentageRows } = report;

	const formatWeight = (kg: number) => formatBaseValue(kg, 'weight', units.weight);

	return (
		<ReportSection>
			<ReportGroup header={t('oneRepMax.weightLifted')} value={formatWeight(weight)} />

			<ReportGroup header={t('oneRepMax.reps')} value={reps.toFixed(0)} />

			<ReportDivider />

			<ReportGroup
				header={t('oneRepMax.estimatedOneRepMaxEpley')}
				value={formatWeight(epley)}
			/>

			<ReportGroup
				header={t('oneRepMax.estimatedOneRepMaxBrzycki')}
				value={formatWeight(brzycki)}
			/>

			{reps > 10 && (
				<ReportGroup
					header={t('oneRepMax.accuracy')}
					value={t('oneRepMax.accuracyNote')}
					fullWidth
				/>
			)}

			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>{t('oneRepMax.percentOfOneRepMax')}</TableHead>
						<TableHead className="text-end">{t('oneRepMax.load')}</TableHead>
					</TableRow>
				</TableHeader>

				<TableBody>
					{percentageRows.map(({ percentage, load }) => (
						<TableRow key={percentage}>
							<TableCell>
								<bdi dir="ltr">{percentage}%</bdi>
							</TableCell>
							<TableCell className="whitespace-nowrap text-end">
								<ReportValue>{formatWeight(load)}</ReportValue>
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
