import ReportSection from '@/components/Report/ReportSection';
import ReportSource from '@/components/Report/ReportSource';
import TypographyH3 from '@/components/TypographyH3';
import { getTranslations } from 'next-intl/server';

const Info = async () => {
	const t = await getTranslations('infoFinance');
	const tCommon = await getTranslations('common');

	return (
		<ReportSection title={t('compoundInterest.title')}>
			<p>{t('compoundInterest.p1')}</p>
			<p>{t('compoundInterest.p2')}</p>

			<div className="mt-4">
				<TypographyH3>{t('keyTakeaways')}</TypographyH3>

				<ul className="my-4 ml-6 list-disc [&>li]:mt-2">
					<li>{t('compoundInterest.takeaway1')}</li>
					<li>{t('compoundInterest.takeaway2')}</li>
					<li>{t('compoundInterest.takeaway3')}</li>
					<li>{t('compoundInterest.takeaway4')}</li>
					<li>{t('compoundInterest.takeaway5')}</li>
				</ul>
			</div>

			<p>{tCommon('disclaimers.finance')}</p>

			<ReportSource
				href="https://www.investopedia.com/terms/c/compoundinterest.asp#toc-what-is-compound-interest"
				text="Investopedia"
			/>
		</ReportSection>
	);
};

export default Info;
