import { getAuthSession } from '@/app/actions/auth';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { Button } from '../ui/button';
import LoginModal from './LoginModal';
import Logo from './Logo';
import PreferencesModal from './PreferencesModal';
import PremiumModal from './PremiumModal';
import ThemeToggler from './ThemeToggler';
import UserAccountNav from './UserAccountNav';

const Nav = async () => {
	const session = await getAuthSession();
	const t = await getTranslations('nav');

	return (
		<header className="sticky inset-x-0 top-0 w-full z-50 bg-card/75 border-b-2 backdrop-blur-sm">
			<div className="flex max-w-6xl items-center justify-between h-14 mx-auto px-6 md:px-8">
				<Logo />

				<div className="gap-2 hidden md:flex">
					<Button variant="link" className="px-2 lg:px-4">
						<Link href="/">{t('calculators')}</Link>
					</Button>

					<PremiumModal />

					{session?.user && (
						<Button variant="link" className="px-2 lg:px-4">
							<Link
								rel="noreferrer"
								target="_blank"
								href={process.env.NEXT_PUBLIC_STRIPE_CUSTOMER_PORTAL_URL! || '#'}
							>
								{t('billingPortal')}
							</Link>
						</Button>
					)}
				</div>

				<div className="flex items-center gap-2">
					<PreferencesModal />

					<ThemeToggler />

					{session?.user ? <UserAccountNav user={session.user} /> : <LoginModal />}
				</div>
			</div>
		</header>
	);
};

export default Nav;
