import ReportSection from '@/components/Report/ReportSection';
import ReportSource from '@/components/Report/ReportSource';
import TypographyH3 from '@/components/TypographyH3';
import { getTranslations } from 'next-intl/server';

const Info = async () => {
	const t = await getTranslations('infoFinance');
	const tCommon = await getTranslations('common');

	return (
		<ReportSection title={t('annualizedReturn.title')}>
			<p>{t('annualizedReturn.p1')}</p>

			<p>{t('annualizedReturn.p2')}</p>

			<div className="mt-4">
				<TypographyH3>{t('keyTakeaways')}</TypographyH3>

				<ul className="my-4 ml-6 list-disc [&>li]:mt-2">
					<li>{t('annualizedReturn.takeaway1')}</li>
					<li>{t('annualizedReturn.takeaway2')}</li>
					<li>{t('annualizedReturn.takeaway3')}</li>
				</ul>
			</div>

			<p>{tCommon('disclaimers.finance')}</p>

			<ReportSource
				href="https://www.investopedia.com/terms/a/annualized-total-return.asp#toc-what-is-annualized-total-return"
				text="Investopedia"
			/>
		</ReportSection>
	);
};

export default Info;
