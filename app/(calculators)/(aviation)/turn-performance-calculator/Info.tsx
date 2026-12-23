import ReportSection from '@/components/Report/ReportSection';
import ReportSource from '@/components/Report/ReportSource';
import TypographyH3 from '@/components/TypographyH3';
import { getTranslations } from 'next-intl/server';

const Info = async () => {
	const t = await getTranslations('infoAviation');
	const tCommon = await getTranslations('common');

	return (
		<ReportSection title={t('turnPerformance.title')}>
			<p>{t('turnPerformance.p1')}</p>

			<div className="mt-4">
				<TypographyH3>{t('turnPerformance.rateAndRadius.heading')}</TypographyH3>

				<p className="mt-4">{t('turnPerformance.rateAndRadius.p1')}</p>
				<p className="mt-4">{t('turnPerformance.rateAndRadius.p2')}</p>
			</div>

			<div className="mt-4">
				<TypographyH3>{t('turnPerformance.standardRateTurn.heading')}</TypographyH3>

				<p className="mt-4">{t('turnPerformance.standardRateTurn.p1')}</p>

				<ul className="mt-4 list-disc pl-6 space-y-2">
					<li>{t('turnPerformance.standardRateTurn.item1')}</li>
					<li>{t('turnPerformance.standardRateTurn.item2')}</li>
					<li>{t('turnPerformance.standardRateTurn.item3')}</li>
				</ul>

				<p className="mt-4">{t('turnPerformance.standardRateTurn.p2')}</p>
			</div>

			<div className="mt-4">
				<TypographyH3>{t('turnPerformance.loadFactor.heading')}</TypographyH3>

				<p className="mt-4">{t('turnPerformance.loadFactor.p1')}</p>
				<p className="mt-4">{t('turnPerformance.loadFactor.p2')}</p>
			</div>

			<p>{tCommon('disclaimers.aviation')}</p>

			<ReportSource
				href="https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/phak"
				text="FAA Pilot's Handbook of Aeronautical Knowledge"
			/>
		</ReportSection>
	);
};

export default Info;
