import ReportSection from '@/components/Report/ReportSection';
import ReportSource from '@/components/Report/ReportSource';
import TypographyH3 from '@/components/TypographyH3';
import { getTranslations } from 'next-intl/server';

const Info = async () => {
	const t = await getTranslations('infoFinance');
	const tCommon = await getTranslations('common');

	return (
		<ReportSection title={t('priceToEarningsRatio.title')}>
			<p>{t('priceToEarningsRatio.p1')}</p>

			<div className="mt-4">
				<TypographyH3>{t('keyTakeaways')}</TypographyH3>

				<ul className="my-4 ml-6 list-disc [&>li]:mt-2">
					<li>{t('priceToEarningsRatio.takeaway1')}</li>
					<li>{t('priceToEarningsRatio.takeaway2')}</li>
					<li>{t('priceToEarningsRatio.takeaway3')}</li>
					<li>{t('priceToEarningsRatio.takeaway4')}</li>
					<li>{t('priceToEarningsRatio.takeaway5')}</li>
				</ul>
			</div>

			<p>{tCommon('disclaimers.finance')}</p>

			<ReportSource
				href="https://www.investopedia.com/terms/p/price-earningsratio.asp#toc-what-is-the-price-to-earnings-pe-ratio"
				text="Investopedia"
			/>
		</ReportSection>
	);
};

export default Info;
