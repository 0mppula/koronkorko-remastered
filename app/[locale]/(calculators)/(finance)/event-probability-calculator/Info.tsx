import ReportSection from '@/components/Report/ReportSection';
import ReportSource from '@/components/Report/ReportSource';
import TypographyH3 from '@/components/TypographyH3';
import { getTranslations } from 'next-intl/server';

const Info = async () => {
	const t = await getTranslations('infoFinance');
	const tCommon = await getTranslations('common');

	return (
		<ReportSection title={t('eventProbability.title')}>
			<p>{t('eventProbability.p1')}</p>

			<p>{t('eventProbability.p2')}</p>

			<div className="mt-4">
				<TypographyH3>{t('keyTakeaways')}</TypographyH3>

				<ul className="my-4 ml-6 list-disc [&>li]:mt-2">
					<li>{t('eventProbability.takeaway1')}</li>
					<li>{t('eventProbability.takeaway2')}</li>
					<li>{t('eventProbability.takeaway3')}</li>
				</ul>
			</div>

			<p>{tCommon('disclaimers.finance')}</p>

			<ReportSource href="https://en.wikipedia.org/wiki/Probability" text="Wikipedia" />
		</ReportSection>
	);
};

export default Info;
