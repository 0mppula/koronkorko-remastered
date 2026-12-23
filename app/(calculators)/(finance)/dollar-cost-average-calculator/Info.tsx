import ReportSection from '@/components/Report/ReportSection';
import ReportSource from '@/components/Report/ReportSource';
import TypographyH3 from '@/components/TypographyH3';
import { getTranslations } from 'next-intl/server';

const Info = async () => {
	const t = await getTranslations('infoFinance');
	const tCommon = await getTranslations('common');

	return (
		<ReportSection title={t('dollarCostAverage.title')}>
			<p>{t('dollarCostAverage.p1')}</p>

			<p>{t('dollarCostAverage.p2')}</p>

			<p>{t('dollarCostAverage.p3')}</p>

			<p>{t('dollarCostAverage.p4')}</p>

			<p>{t('dollarCostAverage.p5')}</p>

			<div className="mt-4">
				<TypographyH3>{t('keyTakeaways')}</TypographyH3>

				<ul className="my-4 ml-6 list-disc [&>li]:mt-2">
					<li>{t('dollarCostAverage.takeaway1')}</li>
					<li>{t('dollarCostAverage.takeaway2')}</li>
					<li>{t('dollarCostAverage.takeaway3')}</li>
					<li>{t('dollarCostAverage.takeaway4')}</li>
					<li>{t('dollarCostAverage.takeaway5')}</li>
				</ul>
			</div>

			<p>{tCommon('disclaimers.finance')}</p>

			<ReportSource
				href="https://www.investopedia.com/terms/d/dollarcostaveraging.asp#toc-what-is-dollar-cost-averaging"
				text="Investopedia"
			/>
		</ReportSection>
	);
};

export default Info;
