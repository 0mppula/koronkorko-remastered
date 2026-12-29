import type { Messages } from '@/i18n/messages';
import { formatNumber, formatPercentage } from '@/lib/utils';
import { PercentageReportProps } from '@/types/calculations';
import { ReportRow } from '@/types/report';
import type { createTranslator } from 'next-intl';

// The same type as useTranslations('everyday') returns.
type EverydayTranslator = ReturnType<typeof createTranslator<Messages, 'everyday'>>;

// Rounded first, because Intl shows a small negative number as -0.00.
const roundShown = (value: number) => Number(value.toFixed(2)) || 0;

export const getPercentageRows = (
	{ kind, inputs, result, difference }: PercentageReportProps,
	{ t }: { t: EverydayTranslator }
): ReportRow[] => {
	const isResultPercentage = kind === 'percentageShare' || kind === 'percentageChange';

	const formatShown = (value: number, isPercentage: boolean) =>
		isPercentage ? formatPercentage(roundShown(value)) : formatNumber(roundShown(value), 2);

	return [
		{
			id: 'result',
			label: t('percentage.result'),
			value: formatShown(result, isResultPercentage),
			number: result,
		},
		...(difference === null
			? []
			: [
					{
						id: 'difference',
						label: t('percentage.difference'),
						value: formatShown(difference, false),
						number: difference,
					},
				]),
		...inputs.map(({ name, label, value }, index) => ({
			id: name,
			label: t(`percentage.${label}`),
			value: formatShown(value, name === 'percentage'),
			number: value,
			startsGroup: index === 0,
		})),
	];
};
