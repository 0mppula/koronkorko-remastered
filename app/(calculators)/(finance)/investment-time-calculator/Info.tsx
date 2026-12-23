import ReportSection from '@/components/Report/ReportSection';
import ReportSource from '@/components/Report/ReportSource';
import TypographyH3 from '@/components/TypographyH3';
import { getTranslations } from 'next-intl/server';

const Info = async () => {
	const t = await getTranslations('infoFinance');
	const tCommon = await getTranslations('common');

	return (
		<ReportSection title={t('investmentTime.title')}>
			<p>{t('investmentTime.p1')}</p>

			<div className="mt-4">
				<TypographyH3>{t('keyTakeaways')}</TypographyH3>

				<ul className="my-4 ml-6 list-disc [&>li]:mt-2">
					<li>{t('investmentTime.takeaway1')}</li>
					<li>{t('investmentTime.takeaway2')}</li>
					<li>{t('investmentTime.takeaway3')}</li>
					<li>{t('investmentTime.takeaway4')}</li>
					<li>{t('investmentTime.takeaway5')}</li>
				</ul>
			</div>

			<p>{tCommon('disclaimers.finance')}</p>

			<ReportSource
				href="https://www.investopedia.com/terms/t/timehorizon.asp#toc-what-is-an-investment-time-horizon"
				text="Investopedia"
			/>
		</ReportSection>
	);
};

export default Info;
