import Footer from '@/components/Footer.tsx';
import ConsentModal from '@/components/Modals/ConsentModal';
import Nav from '@/components/Nav';
import ToTop from '@/components/ToTop';
import Providers from '@/components/providers';
import { Toaster } from '@/components/ui/sonner';
import { appName } from '@/constants/data';
import { getClientMessages } from '@/i18n/messages';
import { cn } from '@/lib/utils';
import { Analytics } from '@vercel/analytics/react';
import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages, getTranslations } from 'next-intl/server';
import { Poppins } from 'next/font/google';
import './globals.css';

const poppins = Poppins({
	weight: ['100', '200', '300', '400', '500', '600', '700'],
	subsets: ['latin'],
	style: ['normal', 'italic'],
});

export async function generateMetadata(): Promise<Metadata> {
	const t = await getTranslations('landing');

	return {
		title: `${t('homeTitle')} - ${appName}`,
		description: t('description'),
	};
}

export default async function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	const locale = await getLocale();
	const messages = getClientMessages(await getMessages());

	return (
		<html lang={locale} suppressHydrationWarning>
			<body className={cn(poppins.className, 'overflow-y-scroll')}>
				<Analytics debug={false} />
				<NextIntlClientProvider messages={messages}>
					<Providers>
						<Nav />

						<main className="pt-10 lg:pt-16 flex flex-col min-h-[calc(100vh-3.5rem-2px)] max-w-6xl items-center mx-auto px-6 md:px-8 pb-32">
							{children}
						</main>

						<Footer />

						<ConsentModal />
						<ToTop />
						<Toaster />
					</Providers>
				</NextIntlClientProvider>
			</body>
		</html>
	);
}
