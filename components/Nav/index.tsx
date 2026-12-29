import { getAuthSession } from '@/app/actions/auth';
import { getTranslations } from 'next-intl/server';
import { Button } from '../ui/button';
import HomeLink from './HomeLink';
import LoginModal from './LoginModal';
import Logo from './Logo';
import PreferencesModal from './PreferencesModal';
import PremiumModal from './PremiumModal';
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
						<HomeLink>{t('calculators')}</HomeLink>
					</Button>

					<PremiumModal />

					{session?.user && (
						<Button variant="link" className="px-2 lg:px-4">
							<a
								rel="noreferrer"
								target="_blank"
								href={process.env.NEXT_PUBLIC_STRIPE_CUSTOMER_PORTAL_URL! || '#'}
							>
								{t('billingPortal')}
							</a>
						</Button>
					)}
				</div>

				<div className="flex items-center gap-2">
					<PreferencesModal />

					{session?.user ? <UserAccountNav user={session.user} /> : <LoginModal />}
				</div>
			</div>
		</header>
	);
};

export default Nav;
