'use client';

import { Button } from '@/components/ui/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
import { defaultLocale } from '@/constants/data';
import useConsentModal, { ConsentRequest } from '@/hooks/useConsentModal';
import useLoadingStore from '@/hooks/useLoadingStore';
import { giveConsent } from '@/lib/queryFns/account';
import { useMutation } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import { useRef } from 'react';
import { toast } from 'sonner';

const ConsentModal = () => {
	const { isOpen, request, close } = useConsentModal();
	const { setIsGlobalLoading } = useLoadingStore();
	const focusedBeforeRef = useRef<HTMLElement | null>(null);
	const locale = useLocale();
	const t = useTranslations('account.consent');

	const { mutate } = useMutation({
		mutationFn: ({ kind }: ConsentRequest) => giveConsent(kind),
		onMutate: () => {
			close();
			setIsGlobalLoading(true);
		},
		onError: () => {
			toast.error(t('error'));
		},
		onSettled: () => {
			setIsGlobalLoading(false);
		},
	});

	if (!request) return null;

	const decline = () => {
		close();
		request.onDecline?.();
	};

	return (
		<Dialog
			open={isOpen}
			onOpenChange={(open) => {
				if (!open) decline();
			}}
		>
			<DialogContent
				className="focus:outline-none"
				onOpenAutoFocus={(event) => {
					focusedBeforeRef.current = document.activeElement as HTMLElement | null;
					// The window itself, so that neither answer is preselected.
					event.preventDefault();
					(event.currentTarget as HTMLElement).focus();
				}}
				onCloseAutoFocus={(event) => {
					event.preventDefault();
					focusedBeforeRef.current?.focus();
				}}
			>
				<DialogHeader>
					<DialogTitle className="pr-6">{t(`${request.kind}.title`)}</DialogTitle>
				</DialogHeader>

				<DialogDescription className="text-base text-foreground">
					{t(`${request.kind}.text`)}
				</DialogDescription>

				{locale !== defaultLocale && (
					<p className="text-sm text-muted-foreground">{t('translationNote')}</p>
				)}

				<div className="flex flex-col xs:flex-row gap-4">
					<Button
						type="button"
						variant="secondary"
						className="xs:basis-1/2"
						onClick={decline}
					>
						{t('decline')}
					</Button>

					<Button
						type="button"
						className="xs:basis-1/2"
						onClick={() => mutate(request, { onSuccess: request.onAccept })}
					>
						{t('accept')}
					</Button>
				</div>
			</DialogContent>
		</Dialog>
	);
};

export default ConsentModal;
