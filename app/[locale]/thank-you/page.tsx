import { getAuthSession } from '@/app/actions/auth';
import TypographyH1 from '@/components/TypographyH1';
import { Button } from '@/components/ui/button';
import { Link, redirect } from '@/i18n/navigation';
import { createPageMetadata } from '@/lib/pageMetadata';
import { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';

export async function generateMetadata(): Promise<Metadata> {
	const t = await getTranslations('landing');

	return createPageMetadata({
		path: '/thank-you',
		locale: await getLocale(),
		title: t('homeTitle'),
		description: t('description'),
	});
}

const page = async () => {
	const session = await getAuthSession();

	if (!session || session.user.plan !== 'premium') {
		return redirect({ href: '/', locale: await getLocale() });
	}

	const t = await getTranslations('landing');
	const tCommon = await getTranslations('common');

	return (
		<>
			<TypographyH1>{t('thankYouTitle')}</TypographyH1>

			<p className="mb-4 text-center">{t('thankYouMessage')}</p>

			<Button asChild>
				<Link href="/">{tCommon('calculators')}</Link>
			</Button>
		</>
	);
};

export default page;
