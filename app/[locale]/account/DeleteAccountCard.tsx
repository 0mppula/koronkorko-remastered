import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DELETE_ACCOUNT_WORD } from '@/constants/account';
import { ACCOUNT_QUERY_KEY } from '@/constants/api';
import useLoadingStore from '@/hooks/useLoadingStore';
import { getPathname } from '@/i18n/navigation';
import { deleteAccount } from '@/lib/queryFns/account';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { signOut } from 'next-auth/react';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';

interface DeleteAccountCardProps {
	canDelete: boolean;
}

const DeleteAccountCard = ({ canDelete }: DeleteAccountCardProps) => {
	const [isOpen, setIsOpen] = useState(false);
	const [word, setWord] = useState('');
	const { setIsGlobalLoading } = useLoadingStore();
	const queryClient = useQueryClient();
	const locale = useLocale();
	const t = useTranslations('account');
	const tCommon = useTranslations('common');
	const tNav = useTranslations('nav');

	const { mutate } = useMutation({
		mutationFn: deleteAccount,
		onMutate: () => {
			setIsGlobalLoading(true);
		},
		// Loads the front page, so the spinner stays until then.
		onSuccess: () => signOut({ callbackUrl: getPathname({ href: '/', locale }) }),
		onError: (err) => {
			setIsGlobalLoading(false);
			toast.error(
				isAxiosError(err) && err.response?.status === 409
					? err.response.data.error
					: t('deleteError')
			);
			queryClient.invalidateQueries({ queryKey: [ACCOUNT_QUERY_KEY] });
		},
	});

	// Phones like to add a space after a word.
	const isConfirmed = word.trim() === DELETE_ACCOUNT_WORD;

	return (
		<Card>
			<CardHeader>
				<CardTitle>{t('deleteTitle')}</CardTitle>
			</CardHeader>

			<CardContent className="space-y-4">
				<p>{canDelete ? t('deleteWarning') : t('deleteBlocked')}</p>

				{canDelete ? (
					<Dialog
						open={isOpen}
						onOpenChange={(open) => {
							setWord('');
							setIsOpen(open);
						}}
					>
						<DialogTrigger asChild>
							<Button variant="destructive">{t('deleteButton')}</Button>
						</DialogTrigger>

						<DialogContent>
							<DialogHeader>
								<DialogTitle className="pe-6">{t('deleteTitle')}</DialogTitle>
							</DialogHeader>

							<DialogDescription className="text-base text-foreground">
								{t('deleteWarning')}
							</DialogDescription>

							<form
								className="space-y-4"
								onSubmit={(event) => {
									event.preventDefault();
									if (isConfirmed) mutate();
								}}
							>
								<div className="space-y-2">
									<Label htmlFor="delete-account-word">
										{t('deleteConfirmLabel', { word: DELETE_ACCOUNT_WORD })}
									</Label>

									<Input
										id="delete-account-word"
										value={word}
										onChange={(event) => setWord(event.target.value)}
										autoCapitalize="characters"
										autoComplete="off"
										autoCorrect="off"
										spellCheck={false}
									/>
								</div>

								<div className="flex flex-col xs:flex-row gap-4">
									<Button
										type="button"
										variant="secondary"
										className="xs:basis-1/2"
										onClick={() => setIsOpen(false)}
									>
										{tCommon('cancel')}
									</Button>

									<Button
										type="submit"
										variant="destructive"
										className="xs:basis-1/2"
										disabled={!isConfirmed}
									>
										{t('deleteButton')}
									</Button>
								</div>
							</form>
						</DialogContent>
					</Dialog>
				) : (
					<Button asChild variant="secondary">
						<a
							rel="noreferrer"
							target="_blank"
							href={process.env.NEXT_PUBLIC_STRIPE_CUSTOMER_PORTAL_URL! || '#'}
						>
							{tNav('billingPortal')}
						</a>
					</Button>
				)}
			</CardContent>
		</Card>
	);
};

export default DeleteAccountCard;
