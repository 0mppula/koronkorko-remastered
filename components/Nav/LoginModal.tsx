'use client';

import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from '@/components/ui/dialog';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import useLoginModal from '@/hooks/useLoginModal';
import usePremiumModal from '@/hooks/usePremiumModal';
import { getPathname, Link } from '@/i18n/navigation';
import { LogIn, Menu } from 'lucide-react';
import { signIn } from 'next-auth/react';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { FaGithub, FaGoogle } from 'react-icons/fa';
import { toast } from 'sonner';
import { ButtonWithIcon } from '../ButtonWithIcon';
import { Button } from '../ui/button';
import HomeLink from './HomeLink';

const LoginModal = () => {
	const [googleIsLoading, setGoogleIsLoading] = useState(false);
	const [githubIsLoading, setGithubIsLoading] = useState(false);
	const { setIsOpen: setIsPremiumModalOpen } = usePremiumModal();
	const { isOpen: isloginModalIsOpen, setIsOpen: setIsLoginModalOpen } = useLoginModal();
	const locale = useLocale();
	const t = useTranslations('nav');

	const socialAction = async (provider: string) => {
		const stripePaymentLink = localStorage.getItem('stripePaymentLink');
		const callbackUrl = stripePaymentLink
			? getPathname({
					href: `/auth/callback?callbackUrl=${encodeURIComponent(stripePaymentLink)}`,
					locale,
				})
			: window.location.href;

		localStorage.removeItem('stripePaymentLink');

		if (provider === 'google') {
			setGoogleIsLoading(true);
		}

		if (provider === 'github') {
			setGithubIsLoading(true);
		}

		await signIn(provider, {
			callbackUrl,
			redirect: true,
		}).then((callback) => {
			if (callback?.error) {
				toast.error(t('loginError'));
			}
		});
	};

	return (
		<>
			<Dialog
				open={isloginModalIsOpen}
				onOpenChange={(openState) => setIsLoginModalOpen(openState)}
			>
				{/* Desktop Login button */}
				<DialogTrigger asChild className="hidden md:flex">
					<Button>
						{t('login')}{' '}
						<LogIn className="ms-1 h-[1.125rem] w-[1.125rem] rtl:-scale-x-100" />
					</Button>
				</DialogTrigger>

				{/* Mobile Login button & Nav */}
				<DropdownMenu>
					<DropdownMenuTrigger className="flex md:hidden" asChild>
						<Button size="icon" variant="ghost" aria-label={t('openMenu')}>
							<Menu />
						</Button>
					</DropdownMenuTrigger>

					<DropdownMenuContent>
						<DropdownMenuItem asChild>
							<HomeLink>{t('calculators')}</HomeLink>
						</DropdownMenuItem>

						<DropdownMenuItem
							className="md:hidden"
							onClick={() => setIsPremiumModalOpen(true)}
						>
							{t('premium')}
						</DropdownMenuItem>

						<DropdownMenuSeparator />

						<DialogTrigger className="w-full">
							<DropdownMenuItem>
								{t('login')}{' '}
								<LogIn className="ms-1 h-[1.125rem] w-[1.125rem] rtl:-scale-x-100" />
							</DropdownMenuItem>
						</DialogTrigger>
					</DropdownMenuContent>
				</DropdownMenu>

				{/* Login Modal */}
				<DialogContent>
					<DialogHeader>
						<DialogTitle>{t('loginTitle')}</DialogTitle>
					</DialogHeader>

					<form className="gap-2 flex flex-col" onSubmit={(e) => e.preventDefault()}>
						<ButtonWithIcon
							loading={googleIsLoading}
							disabled={googleIsLoading || githubIsLoading}
							type="button"
							className="w-full"
							icon={FaGoogle}
							onClick={() => socialAction('google')}
						>
							{t('continueWithGoogle')}
						</ButtonWithIcon>

						<ButtonWithIcon
							loading={githubIsLoading}
							disabled={googleIsLoading || githubIsLoading}
							type="button"
							className="w-full"
							icon={FaGithub}
							onClick={() => socialAction('github')}
						>
							{t('continueWithGithub')}
						</ButtonWithIcon>
					</form>

					<DialogDescription>
						{t.rich('loginPrivacy', {
							link: (chunks) => (
								<Link
									href="/privacy"
									className="underline hover:text-primary dark:hover:text-primary"
									onNavigate={() => setIsLoginModalOpen(false)}
								>
									{chunks}
								</Link>
							),
						})}
					</DialogDescription>
				</DialogContent>
			</Dialog>
		</>
	);
};

export default LoginModal;
