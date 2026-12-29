import ReportSection from '@/components/Report/ReportSection';
import ReportSource from '@/components/Report/ReportSource';
import TypographyH3 from '@/components/TypographyH3';
import { getTranslations } from 'next-intl/server';

const Info = async () => {
	const t = await getTranslations('infoAviation');
	const tCommon = await getTranslations('common');

	return (
		<ReportSection title={t('fuelPlanning.title')}>
			<p>{t('fuelPlanning.p1')}</p>

			<div className="mt-4">
				<TypographyH3>{t('keyTerms')}</TypographyH3>

				<ul className="my-4 ml-6 list-disc [&>li]:mt-2">
					<li>{t('fuelPlanning.keyTerms.item1')}</li>
					<li>{t('fuelPlanning.keyTerms.item2')}</li>
					<li>{t('fuelPlanning.keyTerms.item3')}</li>
					<li>{t('fuelPlanning.keyTerms.item4')}</li>
				</ul>

				<p>{t('fuelPlanning.keyTerms.p1')}</p>
			</div>

			<div className="mt-4">
				<TypographyH3>{t('fuelPlanning.reserveFuel.heading')}</TypographyH3>

				<p className="mt-4">{t('fuelPlanning.reserveFuel.p1')}</p>
			</div>

			<div className="mt-4">
				<TypographyH3>{t('fuelPlanning.volumeAndMass.heading')}</TypographyH3>

				<p className="mt-4">{t('fuelPlanning.volumeAndMass.p1')}</p>
				<p className="mt-4">{t('fuelPlanning.volumeAndMass.p2')}</p>
				<p className="mt-4">{t('fuelPlanning.volumeAndMass.p3')}</p>
			</div>

			<p>{tCommon('disclaimers.aviation')}</p>

			<ReportSource
				href="https://www.faa.gov/regulations_policies/handbooks_manuals/aviation"
				text="FAA Aviation Handbooks & Manuals"
			/>
		</ReportSection>
	);
};

export default Info;
