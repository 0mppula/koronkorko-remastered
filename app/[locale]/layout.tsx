import Footer from '@/components/Footer.tsx';
import ConsentModal from '@/components/Modals/ConsentModal';
import Nav from '@/components/Nav';
import ToTop from '@/components/ToTop';
import Providers from '@/components/providers';
import { Toaster } from '@/components/ui/sonner';
import { htmlLang, localeDirections, siteUrl } from '@/constants/data';
import { getClientMessages } from '@/i18n/messages';
import { isLocale } from '@/lib/locale';
import { cn } from '@/lib/utils';
import { Analytics } from '@vercel/analytics/react';
import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { Poppins } from 'next/font/google';
import { notFound } from 'next/navigation';
import '../globals.css';

const poppins = Poppins({
	weight: ['100', '200', '300', '400', '500', '600', '700'],
	subsets: ['latin'],
	style: ['normal', 'italic'],
	// app/globals.css uses it: some languages need fonts beside it.
	variable: '--font-poppins',
});

// Titles and descriptions come from createPageMetadata in each page.tsx.
export const metadata: Metadata = { metadataBase: new URL(siteUrl) };

export default async function RootLayout({
	children,
	params,
}: Readonly<{
	children: React.ReactNode;
	params: Promise<{ locale: string }>;
}>) {
	const { locale } = await params;

	// Only addresses that proxy.ts skips, such as `/missing.txt`, get here without a language.
	if (!isLocale(locale)) notFound();

	// For the others that it skips, such as `/fi/missing.txt`.
	setRequestLocale(locale);

	const messages = getClientMessages(await getMessages());

	return (
		<html lang={htmlLang[locale]} dir={localeDirections[locale]} suppressHydrationWarning>
			<body className={cn(poppins.variable, 'overflow-y-scroll')}>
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
