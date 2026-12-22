import ReportSection from '@/components/Report/ReportSection';
import ReportSource from '@/components/Report/ReportSource';
import TypographyH3 from '@/components/TypographyH3';
import { getTranslations } from 'next-intl/server';

const Info = async () => {
	const t = await getTranslations('infoFinance');
	const tCommon = await getTranslations('common');

	return (
		<ReportSection title={t('markup.title')}>
			<p>{t('markup.p1')}</p>

			<p>{t('markup.p2')}</p>

			<div className="mt-4">
				<TypographyH3>{t('keyTakeaways')}</TypographyH3>

				<ul className="my-4 ml-6 list-disc [&>li]:mt-2">
					<li>{t('markup.takeaway1')}</li>
					<li>{t('markup.takeaway2')}</li>
					<li>{t('markup.takeaway3')}</li>
					<li>{t('markup.takeaway4')}</li>
					<li>{t('markup.takeaway5')}</li>
					<li>{t('markup.takeaway6')}</li>
				</ul>
			</div>

			<p>{tCommon('disclaimers.finance')}</p>

			<ReportSource
				href="https://www.investopedia.com/terms/m/markup.asp"
				text="Investopedia"
			/>
		</ReportSection>
	);
};

export default Info;
