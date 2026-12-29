import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { AccountSummary } from '@/types/account';
import { useTranslations } from 'next-intl';
import DownloadButton from './DownloadButton';

interface DataCardProps {
	account: AccountSummary;
}

const DataCard = ({ account }: DataCardProps) => {
	const t = useTranslations('account');

	const rows = [
		{ id: 'name', label: t('name'), value: account.name || t('notGiven') },
		{ id: 'email', label: t('email'), value: account.email || t('notGiven') },
		{ id: 'saved', label: t('savedCalculations'), value: account.savedCount },
	];

	return (
		<Card>
			<CardHeader>
				<CardTitle>{t('yourData')}</CardTitle>
			</CardHeader>

			<CardContent className="space-y-4">
				<dl className="space-y-3">
					{rows.map(({ id, label, value }) => (
						<div key={id}>
							<dt className="text-sm text-muted-foreground">{label}</dt>
							<dd className="break-words">{value}</dd>
						</div>
					))}
				</dl>

				<p>{t('downloadHint')}</p>

				<DownloadButton />
			</CardContent>
		</Card>
	);
};

export default DataCard;
