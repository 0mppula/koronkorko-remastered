'use client';

import { LOCALE_HEADER } from '@/lib/locale';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import axios from 'axios';
import { SessionProvider } from 'next-auth/react';
import { useLocale } from 'next-intl';
import { ThemeProvider } from 'next-themes';
import { PropsWithChildren } from 'react';
import { TooltipProvider } from '../ui/tooltip';
import DirectionProvider from './DirectionProvider';
import UserPreferencesProvider from './UserPreferencesProvider';

const queryClient = new QueryClient();

const Providers = ({ children }: PropsWithChildren) => {
	const locale = useLocale();

	// Errors of the API come in the language of the page. Set while rendering and not in an effect,
	// because the effects of the components below send the first requests.
	if (typeof window !== 'undefined') {
		axios.defaults.headers.common[LOCALE_HEADER] = locale;
	}

	return (
		<QueryClientProvider client={queryClient}>
			<ThemeProvider attribute="class" defaultTheme="system" enableSystem>
				<SessionProvider>
					<UserPreferencesProvider>
						<DirectionProvider>
							<TooltipProvider>{children}</TooltipProvider>
						</DirectionProvider>
					</UserPreferencesProvider>
				</SessionProvider>
			</ThemeProvider>
		</QueryClientProvider>
	);
};

export default Providers;
