'use client';

import ReportSection from '@/components/Report/ReportSection';
import ReportSpinner from '@/components/Spinners/ReportSpinner';
import {
	ICompoundInterestChartData,
	createCounpoundInterestChartData,
	createCounpoundInterestTableData,
} from '@/lib/createCounpoundInterestChartData';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import dynamic from 'next/dynamic';
import { useCallback, useEffect, useMemo, useState } from 'react';
import BreakdownControls from './BreakdownControls';
import BreakdownTable from './BreakdownTable';
import { ReportProps } from './Calculator';

const BreakdownChartError = () => {
	const t = useTranslations('finance');

	return <p className="w-full">{t('compoundInterest.chartError')}</p>;
};

// The chart library is large, so it loads with the first result. Without the catch, a failed
// download would replace the whole page with an error.
const BreakdownChart = dynamic(
	() => import('./BreakdownChart').catch(() => ({ default: BreakdownChartError })),
	{
		ssr: false,
		// As tall as the chart, so the page doesn't jump.
		loading: () => (
			<div className="h-[416px] w-full flex items-center">
				<ReportSpinner />
			</div>
		),
	}
);

const Breakdown = ({ report }: ReportProps) => {
	const t = useTranslations('finance');
	const [visualizationType, setVisualizationType] = useState<'chart' | 'table'>('chart');
	const [breakdownInterval, setBreakdownInterval] = useState<'monthly' | 'yearly'>('yearly');

	const {
		startingBalance,
		contribution,
		contributionFrequency,
		interestRate,
		duration,
		durationMultiplier,
		contributionMultiplier,
		compoundFrequency,
	} = report;

	const queryClient = useQueryClient();
	useEffect(() => {
		if (report) {
			queryClient.invalidateQueries({
				queryKey: ['COMPOUND_INTEREST_CALCULATION_BREAKDOWN', report],
			});
		}
	}, [report]);

	const { data: chartData, isLoading: isChartDataLoading } = useQuery<
		ICompoundInterestChartData[]
	>({
		queryKey: ['COMPOUND_INTEREST_CALCULATION_BREAKDOWN', report],
		queryFn: () =>
			createCounpoundInterestChartData({
				compoundFrequency,
				contribution,
				contributionFrequency,
				contributionMultiplier,
				duration,
				durationMultiplier,
				interestRate,
				startingBalance,
			}),
		refetchOnWindowFocus: false,
	});

	const filterChartBreakdownByInterval = useCallback(
		(data: ICompoundInterestChartData[]) => {
			// Filter data array so that the first and the last elements stay
			// Additionally filter elements either yearly (1/12) or monthly (1/1)
			const filterFrequency = breakdownInterval === 'yearly' ? 12 : 1;
			let lastInsertIndex = 0;

			const filtered: ICompoundInterestChartData[] = [];

			data.forEach((el, i) => {
				if (i === 0) {
					// Always add the fist element
					filtered.push(el);
				} else if (i === data.length - 1) {
					// Always add the last element
					filtered.push(el);
				} else if (i === lastInsertIndex + filterFrequency) {
					// Add elements depending on breakdown frequency
					filtered.push(el);
					lastInsertIndex = i;
				}
			});

			return filtered;
		},
		[breakdownInterval]
	);

	const filteredChartData = useMemo(() => {
		if (chartData) {
			return filterChartBreakdownByInterval(chartData);
		}
		return [];
	}, [chartData, breakdownInterval]);

	const filteredTableData = useMemo(() => {
		if (filteredChartData.length > 0) {
			return createCounpoundInterestTableData(filteredChartData);
		}
		return [];
	}, [filteredChartData, breakdownInterval]);

	return (
		<ReportSection isLoading={isChartDataLoading} title={t('compoundInterest.breakdown')}>
			<BreakdownControls
				isLoading={isChartDataLoading}
				visualizationType={visualizationType}
				setVisualizationType={setVisualizationType}
				breakdownInterval={breakdownInterval}
				setBreakdownInterval={setBreakdownInterval}
				data={filteredTableData}
				report={report}
			/>

			{visualizationType === 'chart' ? (
				<BreakdownChart
					data={filteredChartData}
					report={report}
					breakdownInterval={breakdownInterval}
				/>
			) : (
				<BreakdownTable
					data={filteredTableData}
					report={report}
					breakdownInterval={breakdownInterval}
				/>
			)}
		</ReportSection>
	);
};

export default Breakdown;
