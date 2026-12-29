'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import usePremiumModal from '@/hooks/usePremiumModal';
import { Link } from '@/i18n/navigation';
import { LogOut } from 'lucide-react';
import type { User } from 'next-auth';
import { signOut } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { Button } from '../ui/button';
import HomeLink from './HomeLink';

interface UserAccountNavProps {
	user: Pick<User, 'name' | 'image' | 'email'>;
}

const UserAccountNav = ({ user }: UserAccountNavProps) => {
	const { setIsOpen } = usePremiumModal();
	const t = useTranslations('nav');

	const initials = useMemo(() => {
		return user?.name
			?.split(' ', 2)
			.map((name) => name[0])
			.join('')
			.toUpperCase()
			.slice(0, 2);
	}, [user.name]);

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button
					variant="ghost"
					size="icon"
					suppressHydrationWarning
					aria-label={t('openUserMenu')}
				>
					<Avatar className="h-[1.625rem] w-[1.625rem]">
						<AvatarImage src={user?.image ? user.image : ''} />

						<AvatarFallback className="text-[0.75rem] border-card-foreground border-2">
							{initials}
						</AvatarFallback>
					</Avatar>
				</Button>
			</DropdownMenuTrigger>

			<DropdownMenuContent align="end">
				<DropdownMenuLabel>
					{user.name && <p className="font-normal">{user.name}</p>}
				</DropdownMenuLabel>

				<DropdownMenuLabel>
					{user.email && (
						<p className="flex w-[200px] font-normal text-gray-500 dark:text-gray-400">
							{/* Cut off at its end, also on a right-to-left page. */}
							<bdi className="truncate">{user.email}</bdi>
						</p>
					)}
				</DropdownMenuLabel>

				<DropdownMenuSeparator />

				<DropdownMenuItem asChild>
					<Link href="/account">{t('account')}</Link>
				</DropdownMenuItem>

				<DropdownMenuItem className="md:hidden" asChild>
					<HomeLink>{t('calculators')}</HomeLink>
				</DropdownMenuItem>

				<DropdownMenuItem className="md:hidden" onClick={() => setIsOpen(true)}>
					{t('pricing')}
				</DropdownMenuItem>

				<DropdownMenuItem className="md:hidden" asChild>
					<a
						rel="noreferrer"
						target="_blank"
						href={process.env.NEXT_PUBLIC_STRIPE_CUSTOMER_PORTAL_URL! || '#'}
					>
						{t('billingPortal')}
					</a>
				</DropdownMenuItem>

				<DropdownMenuSeparator />

				<DropdownMenuItem className="focus:bg-destructive/25" onClick={() => signOut()}>
					<LogOut aria-hidden className="me-2 h-4 w-4 rtl:-scale-x-100" /> {t('signOut')}
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
};

export default UserAccountNav;
