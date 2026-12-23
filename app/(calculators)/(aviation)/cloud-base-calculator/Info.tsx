import ReportSection from '@/components/Report/ReportSection';
import ReportSource from '@/components/Report/ReportSource';
import TypographyH3 from '@/components/TypographyH3';
import { getTranslations } from 'next-intl/server';

const Info = async () => {
	const t = await getTranslations('infoAviation');
	const tCommon = await getTranslations('common');

	return (
		<ReportSection title={t('cloudBase.title')}>
			<p>{t('cloudBase.p1')}</p>

			<div className="mt-4">
				<TypographyH3>{t('cloudBase.rule.heading')}</TypographyH3>

				<p className="mt-4">{t('cloudBase.rule.p1')}</p>
				<p className="mt-4">{t('cloudBase.rule.p2')}</p>
				<p className="mt-4">{t('cloudBase.rule.p3')}</p>
			</div>

			<div className="mt-4">
				<TypographyH3>{t('cloudBase.whenItApplies.heading')}</TypographyH3>

				<p className="mt-4">{t('cloudBase.whenItApplies.p1')}</p>
			</div>

			<div className="mt-4">
				<TypographyH3>{t('cloudBase.aglAndMsl.heading')}</TypographyH3>

				<p className="mt-4">{t('cloudBase.aglAndMsl.p1')}</p>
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
