import { createPageMetadata } from '@/lib/pageMetadata';
import { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import Body from './Body';

export async function generateMetadata(): Promise<Metadata> {
	const t = await getTranslations('landing');

	return createPageMetadata({
		path: '/auth/callback',
		locale: await getLocale(),
		title: t('redirectingTitle'),
		description: t('description'),
	});
}

const page = () => {
	return <Body />;
};

export default page;
