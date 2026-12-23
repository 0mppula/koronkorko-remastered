import ReportSection from '@/components/Report/ReportSection';
import ReportSource from '@/components/Report/ReportSource';
import TypographyH3 from '@/components/TypographyH3';
import { getTranslations } from 'next-intl/server';

const Info = async () => {
	const t = await getTranslations('infoAviation');
	const tCommon = await getTranslations('common');

	return (
		<ReportSection title={t('densityAltitude.title')}>
			<p>{t('densityAltitude.p1')}</p>

			<div className="mt-4">
				<TypographyH3>{t('keyTerms')}</TypographyH3>

				<ul className="my-4 ml-6 list-disc [&>li]:mt-2">
					<li>{t('densityAltitude.keyTerms.item1')}</li>
					<li>{t('densityAltitude.keyTerms.item2')}</li>
					<li>{t('densityAltitude.keyTerms.item3')}</li>
				</ul>
			</div>

			<div className="mt-4">
				<TypographyH3>{t('densityAltitude.whyItMatters.heading')}</TypographyH3>

				<p className="mt-4">{t('densityAltitude.whyItMatters.p1')}</p>
			</div>

			<div className="mt-4">
				<TypographyH3>{t('howItIsCalculated')}</TypographyH3>

				<p className="mt-4">{t('densityAltitude.howItIsCalculated.p1')}</p>

				<ul className="my-4 ml-6 list-disc [&>li]:mt-2">
					<li>{t('densityAltitude.howItIsCalculated.item1')}</li>
					<li>{t('densityAltitude.howItIsCalculated.item2')}</li>
					<li>{t('densityAltitude.howItIsCalculated.item3')}</li>
				</ul>

				<p>{t('densityAltitude.howItIsCalculated.p2')}</p>
				<p className="mt-4">{t('densityAltitude.howItIsCalculated.p3')}</p>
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
