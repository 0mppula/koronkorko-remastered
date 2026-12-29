'use client';

import { Skeleton } from '@/components/ui/skeleton';
import { ACCOUNT_QUERY_KEY } from '@/constants/api';
import { getAccount } from '@/lib/queryFns/account';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import ConsentCard from './ConsentCard';
import DataCard from './DataCard';
import DeleteAccountCard from './DeleteAccountCard';

const Account = () => {
	const t = useTranslations('account');

	const { data: account, isError } = useQuery({
		queryKey: [ACCOUNT_QUERY_KEY],
		queryFn: getAccount,
	});

	if (!account) {
		return isError ? (
			<p className="text-center">{t('loadError')}</p>
		) : (
			<div className="space-y-6">
				{Array.from({ length: 3 }).map((_, i) => (
					<Skeleton key={`account-card-${i}`} className="h-48" />
				))}
			</div>
		);
	}

	return (
		<div className="space-y-6">
			<DataCard account={account} />

			<ConsentCard consents={account.consents} />

			<DeleteAccountCard canDelete={account.canDelete} />
		</div>
	);
};

export default Account;
