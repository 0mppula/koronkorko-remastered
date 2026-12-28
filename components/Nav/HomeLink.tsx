'use client';

import Link from 'next/link';
import { ComponentProps } from 'react';

// Next.js 16 doesn't scroll when a link leads to the page that is already open.
const scrollUpOnHomePage = () => {
	if (window.location.pathname === '/' && !window.location.search) {
		window.scrollTo(0, 0);
	}
};

const HomeLink = (props: Omit<ComponentProps<typeof Link>, 'href' | 'onNavigate'>) => (
	<Link {...props} href="/" onNavigate={scrollUpOnHomePage} />
);

export default HomeLink;
