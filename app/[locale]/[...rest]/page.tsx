import { createPageMetadata } from '@/lib/pageMetadata';
import { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';

export async function generateMetadata(): Promise<Metadata> {
	const t = await getTranslations('common');

	return createPageMetadata({ path: '/[...rest]', title: t('notFoundTitle') });
}

// Every address without a page. Without this one, Next.js answers with its own English 404 page.
const page = () => {
	notFound();
};

export default page;
