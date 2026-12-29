import CalculatorContainer from '@/components/Form/CalculatorContainer';
import TypographyH1 from '@/components/TypographyH1';
import { appName } from '@/constants/data';
import { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { getAuthSession } from '../actions/auth';
import Account from './Account';
import SignedOut from './SignedOut';

export async function generateMetadata(): Promise<Metadata> {
	const t = await getTranslations('account');

	return {
		title: `${t('title')} - ${appName}`,
		description: t('description'),
		robots: { index: false },
	};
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
