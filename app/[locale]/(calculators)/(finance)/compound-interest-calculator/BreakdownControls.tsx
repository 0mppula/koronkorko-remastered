'use client';

import { ButtonWithIcon } from '@/components/ButtonWithIcon';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ICompoundInterestTableData } from '@/lib/createCounpoundInterestChartData';
import { format } from 'date-fns';
import type { IJsonSheet, ISettings } from 'json-as-xlsx';
import { Download } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { ReportProps } from './Calculator';

interface BreakdownControlsProps extends ReportProps {
	isLoading: boolean;
	visualizationType: 'chart' | 'table';
	setVisualizationType: (value: 'chart' | 'table') => void;
	breakdownInterval: 'monthly' | 'yearly';
	setBreakdownInterval: (value: 'monthly' | 'yearly') => void;
	data: ICompoundInterestTableData[];
}

const BreakdownControls = ({
	isLoading,
	breakdownInterval,
	setBreakdownInterval,
	setVisualizationType,
	visualizationType,
	data,
	report,
}: BreakdownControlsProps) => {
	const [canGenerateXlsx, setCanGenerateXlsx] = useState(true);
	const [isXlsxLoading, setIsXlsxLoading] = useState(false);

	const t = useTranslations('finance');
	const tCommon = useTranslations('common');

	const session = useSession();

	const isDepositting = report.contributionMultiplier === 1;

	// Rate limit the excel download.
	useEffect(() => {
		let rateLimit: NodeJS.Timeout;

		if (!canGenerateXlsx) {
			rateLimit = setTimeout(() => {
				setCanGenerateXlsx(true);

				toast.success(t('compoundInterest.exportSuccess'));
			}, 500);
		}

		return () => {
			clearTimeout(rateLimit);
		};
	}, [canGenerateXlsx, t]);

	const handleBreakdownIntervalChange = (value: 'yearly' | 'monthly') => {
		setBreakdownInterval(value);
	};

	const handleVisualizationTypeChange = (value: 'chart' | 'table') => {
		setVisualizationType(value);
	};

	// The spreadsheet library is large, so it loads when it is first needed.
	const loadXlsx = async () => {
		setIsXlsxLoading(true);

		try {
			return (await import('json-as-xlsx')).default;
		} catch (error) {
			toast.error(tCommon('exportFailed'));
		} finally {
			setIsXlsxLoading(false);
		}
	};

	const downloadToExcel = async () => {
		if (session.status !== 'authenticated') {
			toast.error(t('compoundInterest.signInToDownload'));
			return;
		}

		const xlsx = await loadXlsx();

		if (!xlsx) return;

		const workbook = await new Promise((resolve) => {
			setCanGenerateXlsx(false);
			try {
				const columns: IJsonSheet[] = [
					{
						sheet: t('compoundInterest.sheetName'),
						columns: [
							{
								label:
									breakdownInterval === 'yearly'
										? t('compoundInterest.year')
										: t('compoundInterest.month'),
								value: (row) => row?.i,
							},
							{
								label: isDepositting
									? tCommon('deposit')
									: t('compoundInterest.withdrawal'),
								value: (row) => row?.contributions,
							},
							{
								label: t('compoundInterest.interest'),
								value: (row) => row?.interest,
							},
							{
								label: isDepositting
									? t('compoundInterest.totalDeposits')
									: t('compoundInterest.totalWithdrawals'),
								value: (row) => row?.totalContributions,
							},
							{
								label: t('compoundInterest.totalInterest'),
								value: (row) => row?.totalInterest,
							},
							{
								label: t('compoundInterest.balance'),
								value: (row) => row?.balance,
							},
						], // @ts-ignore
						content: data,
					},
				];

				const settings: ISettings = {
					fileName: `compound-interest-breakdown-${format(new Date(), 'yyyy-MM-dd')}`,
				};

				resolve(xlsx(columns, settings));
			} catch (error) {
				toast.error(t('compoundInterest.exportError'));
			}
		});

		return workbook;
	};

	return (
		<div className="flex flex-col gap-4 sm:flex-row w-full">
			<Tabs
				onValueChange={(value) =>
					handleBreakdownIntervalChange(value as 'monthly' | 'yearly')
				}
				value={breakdownInterval}
				className="w-full"
			>
				<TabsList className="w-full h-11">
					<TabsTrigger value="yearly" className="w-full" disabled={isLoading}>
						{t('compoundInterest.yearly')}
					</TabsTrigger>

					<TabsTrigger value="monthly" className="w-full" disabled={isLoading}>
						{t('compoundInterest.monthly')}
					</TabsTrigger>
				</TabsList>
			</Tabs>

			<Tabs
				onValueChange={(value) => handleVisualizationTypeChange(value as 'chart' | 'table')}
				value={visualizationType}
				className="w-full"
			>
				<TabsList className="w-full h-11">
					<TabsTrigger value="chart" className="w-full" disabled={isLoading}>
						{t('compoundInterest.chart')}
					</TabsTrigger>
					<TabsTrigger value="table" className="w-full" disabled={isLoading}>
						{t('compoundInterest.table')}
					</TabsTrigger>
				</TabsList>
			</Tabs>

			<ButtonWithIcon
				disabled={!canGenerateXlsx || isLoading || session.status === 'loading'}
				onClick={downloadToExcel}
				className="h-11"
				loading={!canGenerateXlsx || isXlsxLoading}
				icon={Download}
			>
				<bdi dir="ltr" aria-hidden>
					.xlsx
				</bdi>
				<span className="sr-only">{t('compoundInterest.downloadXlsx')}</span>
			</ButtonWithIcon>
		</div>
	);
};

export default BreakdownControls;
