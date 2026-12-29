import TypographyH1 from '@/components/TypographyH1';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { getTranslations } from 'next-intl/server';

const NotFound = async () => {
	const t = await getTranslations('common');

	return (
		<>
			<TypographyH1>{t('notFoundTitle')}</TypographyH1>

			<p className="mb-4 text-center">{t('notFoundMessage')}</p>

			<Button asChild>
				<Link href="/">{t('calculators')}</Link>
			</Button>
		</>
	);
};

export default NotFound;
