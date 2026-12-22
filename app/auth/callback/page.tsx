import { appName } from '@/constants/data';
import { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Body from './Body';

export async function generateMetadata(): Promise<Metadata> {
	const t = await getTranslations('landing');

	return {
		title: `${t('redirectingTitle')} - ${appName}`,
	};
}

const page = () => {
	return <Body />;
};

export default page;
