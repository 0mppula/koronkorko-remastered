import { createPageMetadata } from '@/lib/pageMetadata';
import { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';

// Every address without a page. Without this one, Next.js answers with its own English 404 page.
export async function generateMetadata(): Promise<Metadata> {
	const t = await getTranslations('common');

	return createPageMetadata({
		path: '/[...rest]',
		locale: await getLocale(),
		title: t('notFoundTitle'),
	});
}

const page = () => {
	notFound();
};

export default page;
