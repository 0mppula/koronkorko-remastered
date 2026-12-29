import BackButton from '@/components/Form/BackButton';
import CalculatorContainer from '@/components/Form/CalculatorContainer';
import TypographyH1 from '@/components/TypographyH1';
import { createPageMetadata } from '@/lib/pageMetadata';
import { getCalculatorWithPathname } from '@/lib/utils';
import { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import Calculator from './Calculator';
import Info from './Info';

const calculator = getCalculatorWithPathname('price-to-earnings-ratio-calculator');

export async function generateMetadata(): Promise<Metadata> {
	const t = await getTranslations('calculators');

	return createPageMetadata({
		path: `/${calculator.url}`,
		locale: await getLocale(),
		title: t(`${calculator.id}.name`),
		description: t(`${calculator.id}.description`),
	});
}

const page = async () => {
	const t = await getTranslations('calculators');

	return (
		<>
			<TypographyH1>{t(`${calculator.id}.name`)}</TypographyH1>

			<CalculatorContainer>
				<BackButton />

				<Calculator>
					<Info />
				</Calculator>
			</CalculatorContainer>
		</>
	);
};

export default page;
