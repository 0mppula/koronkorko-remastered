'use client';
import ReportSpinner from '@/components/Spinners/ReportSpinner';
import { USER_QUERY_KEY } from '@/constants/api';
import useLoadingStore from '@/hooks/useLoadingStore';
import { createPaymentUrl } from '@/lib/paymentLinks';
import { getUser } from '@/lib/queryFns/auth';
import { User } from '@prisma/client';
import { useQuery } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';

const Body = () => {
	const { status: sessionStatus, data: sessionData } = useSession();
	const { isGlobalLoading } = useLoadingStore();
	const router = useRouter();
	const searchParams = useSearchParams();
	const callbackUrl = searchParams.get('callbackUrl');

	const {
		data: userData,
		isPending,
		isLoading,
		isFetching,
	} = useQuery<User | null>({
		queryKey: [USER_QUERY_KEY, { sessionStatus }],
		queryFn: () => getUser(sessionStatus),
		enabled: sessionStatus === 'authenticated',
		refetchOnWindowFocus: false,
	});

	useEffect(() => {
		// Check if the user is already a premium user or not authenticated.
		if (sessionStatus === 'unauthenticated' || sessionData?.user?.plan === 'premium') {
			router.replace('/');
		}
		// Wait for the email. Unlike isLoading, isPending stays true while the request is paused.
		else if (sessionStatus === 'authenticated' && !isPending) {
			router.replace(createPaymentUrl(callbackUrl, userData?.email) ?? '/');
		}
	}, [sessionStatus, userData, callbackUrl, isPending, sessionData]);

	return (
		<div>
			{!(isLoading || isFetching || sessionStatus === 'loading' || isGlobalLoading) && (
				<ReportSpinner />
			)}
		</div>
	);
};

export default Body;
