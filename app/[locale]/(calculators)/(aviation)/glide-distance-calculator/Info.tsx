import ReportSection from '@/components/Report/ReportSection';
import ReportSource from '@/components/Report/ReportSource';
import TypographyH3 from '@/components/TypographyH3';
import { getTranslations } from 'next-intl/server';

const Info = async () => {
	const t = await getTranslations('infoAviation');
	const tCommon = await getTranslations('common');

	return (
		<ReportSection title={t('glideDistance.title')}>
			<p>{t('glideDistance.p1')}</p>

			<div className="mt-4">
				<TypographyH3>{t('glideDistance.glideRatio.heading')}</TypographyH3>

				<p className="mt-4">{t('glideDistance.glideRatio.p1')}</p>
				<p className="mt-4">{t('glideDistance.glideRatio.p2')}</p>
			</div>

			<div className="mt-4">
				<TypographyH3>{t('glideDistance.wind.heading')}</TypographyH3>

				<p className="mt-4">{t('glideDistance.wind.p1')}</p>
				<p className="mt-4">{t('glideDistance.wind.p2')}</p>
				<p className="mt-4">{t('glideDistance.wind.p3')}</p>
			</div>

			<div className="mt-4">
				<TypographyH3>{t('glideDistance.notIncluded.heading')}</TypographyH3>

				<p className="mt-4">{t('glideDistance.notIncluded.p1')}</p>
			</div>

			<p>{tCommon('disclaimers.aviation')}</p>

			<ReportSource
				href="https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/airplane_handbook"
				text="FAA Airplane Flying Handbook"
			/>
		</ReportSection>
	);
};

export default Info;
