'use client';

import { Link, usePathname } from '@/i18n/navigation';
import { ComponentProps } from 'react';

const HomeLink = (props: Omit<ComponentProps<typeof Link>, 'href' | 'onNavigate'>) => {
	const pathname = usePathname();

	// Next.js 16 doesn't scroll when a link leads to the page that is already open.
	const scrollUpOnHomePage = () => {
		if (pathname === '/' && !window.location.search) {
			window.scrollTo(0, 0);
		}
	};

	return <Link {...props} href="/" onNavigate={scrollUpOnHomePage} />;
};

export default HomeLink;
