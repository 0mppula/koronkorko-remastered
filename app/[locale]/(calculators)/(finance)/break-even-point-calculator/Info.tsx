import ReportSection from '@/components/Report/ReportSection';
import ReportSource from '@/components/Report/ReportSource';
import TypographyH3 from '@/components/TypographyH3';
import { getTranslations } from 'next-intl/server';

const Info = async () => {
	const t = await getTranslations('infoFinance');
	const tCommon = await getTranslations('common');

	return (
		<ReportSection title={t('breakEvenPoint.title')}>
			<p>{t('breakEvenPoint.p1')}</p>

			<div className="mt-4">
				<TypographyH3>{t('keyTakeaways')}</TypographyH3>

				<ul className="my-4 ml-6 list-disc [&>li]:mt-2">
					<li>{t('breakEvenPoint.takeaway1')}</li>
					<li>{t('breakEvenPoint.takeaway2')}</li>
					<li>{t('breakEvenPoint.takeaway3')}</li>
					<li>{t('breakEvenPoint.takeaway4')}</li>
				</ul>
			</div>

			<p>{tCommon('disclaimers.finance')}</p>

			<ReportSource
				href="https://www.investopedia.com/terms/b/breakevenpoint.asp#toc-what-is-the-breakeven-point-bep"
				text="Investopedia"
			/>
		</ReportSection>
	);
};

export default Info;
