import { getAuthSession } from '@/app/actions/auth';
import CalculatorContainer from '@/components/Form/CalculatorContainer';
import TypographyH1 from '@/components/TypographyH1';
import { createPageMetadata } from '@/lib/pageMetadata';
import { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import Account from './Account';
import SignedOut from './SignedOut';

export async function generateMetadata(): Promise<Metadata> {
	const t = await getTranslations('account');

	return createPageMetadata({
		path: '/account',
		locale: await getLocale(),
		title: t('title'),
		description: t('description'),
	});
}

const page = async () => {
	const session = await getAuthSession();
	const t = await getTranslations('account');

	return (
		<>
			<TypographyH1>{t('title')}</TypographyH1>

			<CalculatorContainer>{session ? <Account /> : <SignedOut />}</CalculatorContainer>
		</>
	);
};

export default page;
