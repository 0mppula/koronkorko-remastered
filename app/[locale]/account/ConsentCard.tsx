import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
import { ACCOUNT_QUERY_KEY } from '@/constants/api';
import useLoadingStore from '@/hooks/useLoadingStore';
import { withdrawConsent } from '@/lib/queryFns/account';
import type { AccountConsent } from '@/types/account';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import DownloadButton from './DownloadButton';

interface ConsentCardProps {
	consents: AccountConsent[];
}

const ConsentCard = ({ consents }: ConsentCardProps) => {
	const [isOpen, setIsOpen] = useState(false);
	// Stays after closing, while the window fades out.
	const [selected, setSelected] = useState<AccountConsent | null>(null);
	const titleRef = useRef<HTMLHeadingElement>(null);
	const withdrawButtonRef = useRef<HTMLButtonElement | null>(null);
	const { setIsGlobalLoading } = useLoadingStore();
	const queryClient = useQueryClient();
	const locale = useLocale();
	const t = useTranslations('account');
	const tCommon = useTranslations('common');

	const { mutate } = useMutation({
		mutationFn: ({ kind }: AccountConsent) => withdrawConsent(kind),
		onMutate: () => {
			setIsGlobalLoading(true);
		},
		onSuccess: async () => {
			// The lists of the calculators can hold calculations that are deleted now.
			queryClient.removeQueries({ type: 'inactive' });
			await queryClient.invalidateQueries({ queryKey: [ACCOUNT_QUERY_KEY] });

			toast.success(t('withdrawn'));
			setIsOpen(false);
		},
		onError: () => {
			toast.error(t('withdrawError'));
		},
		onSettled: () => {
			setIsGlobalLoading(false);
		},
	});

	// In the user's time zone.
	const formatDate = (date: string) =>
		new Intl.DateTimeFormat(locale, { dateStyle: 'long' }).format(new Date(date));

	return (
		<Card>
			<CardHeader>
				<CardTitle ref={titleRef} tabIndex={-1} className="focus:outline-none">
					{t('consentTitle')}
				</CardTitle>
			</CardHeader>

			<CardContent>
				{consents.length > 0 ? (
					<ul className="space-y-4">
						{consents.map((consent) => (
							<li
								key={consent.kind}
								className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2"
							>
								<div>
									<p>{t(`consent.${consent.kind}.name`)}</p>

									<p className="text-sm text-muted-foreground">
										{t('givenOn', { date: formatDate(consent.grantedAt) })}
									</p>
								</div>

								<Button
									variant="secondary"
									onClick={(event) => {
										withdrawButtonRef.current = event.currentTarget;
										setSelected(consent);
										setIsOpen(true);
									}}
								>
									{t('withdraw')}
								</Button>
							</li>
						))}
					</ul>
				) : (
					<p>{t('noConsents')}</p>
				)}
			</CardContent>

			{selected && (
				<Dialog open={isOpen} onOpenChange={setIsOpen}>
					<DialogContent
						onCloseAutoFocus={(event) => {
							event.preventDefault();

							// The button is gone when the consent is withdrawn.
							const button = withdrawButtonRef.current;
							(button?.isConnected ? button : titleRef.current)?.focus();
						}}
					>
						<DialogHeader>
							<DialogTitle className="pe-6">{t('withdrawTitle')}</DialogTitle>
						</DialogHeader>

						<DialogDescription className="text-base text-foreground">
							{t('withdrawWarning', { count: selected.savedCount })}
						</DialogDescription>

						{selected.savedCount > 0 && (
							<>
								<p>{t('withdrawDownloadHint')}</p>

								<div>
									<DownloadButton />
								</div>
							</>
						)}

						<div className="flex flex-col xs:flex-row gap-4">
							<Button
								variant="secondary"
								className="xs:basis-1/2"
								onClick={() => setIsOpen(false)}
							>
								{tCommon('cancel')}
							</Button>

							<Button
								variant="destructive"
								className="xs:basis-1/2"
								onClick={() => mutate(selected)}
							>
								{t('withdraw')}
							</Button>
						</div>
					</DialogContent>
				</Dialog>
			)}
		</Card>
	);
};

export default ConsentCard;
