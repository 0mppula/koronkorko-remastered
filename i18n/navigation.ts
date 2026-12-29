import { routing } from '@/i18n/routing';
import { createNavigation } from 'next-intl/navigation';

// Paths go in and come out without a language; these add the one of the page.
export const { Link, getPathname, redirect, usePathname, useRouter } = createNavigation(routing);
