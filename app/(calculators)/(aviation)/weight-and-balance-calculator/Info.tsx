import ReportSection from '@/components/Report/ReportSection';
import ReportSource from '@/components/Report/ReportSource';
import TypographyH3 from '@/components/TypographyH3';
import { getTranslations } from 'next-intl/server';

const Info = async () => {
	const t = await getTranslations('infoAviation');
	const tCommon = await getTranslations('common');

	return (
		<ReportSection title={t('weightAndBalance.title')}>
			<p>{t('weightAndBalance.p1')}</p>

			<div className="mt-4">
				<TypographyH3>{t('keyTerms')}</TypographyH3>

				<ul className="my-4 ml-6 list-disc [&>li]:mt-2">
					<li>{t('weightAndBalance.keyTerms.item1')}</li>
					<li>{t('weightAndBalance.keyTerms.item2')}</li>
					<li>{t('weightAndBalance.keyTerms.item3')}</li>
					<li>{t('weightAndBalance.keyTerms.item4')}</li>
				</ul>
			</div>

			<div className="mt-4">
				<TypographyH3>{t('howItIsCalculated')}</TypographyH3>

				<p className="mt-4">{t('weightAndBalance.howItIsCalculated.p1')}</p>
				<p className="mt-4">{t('weightAndBalance.howItIsCalculated.p2')}</p>
			</div>

			<div className="mt-4">
				<TypographyH3>{t('weightAndBalance.fuelAndStandardWeights.heading')}</TypographyH3>

				<p className="mt-4">{t('weightAndBalance.fuelAndStandardWeights.p1')}</p>
				<p className="mt-4">{t('weightAndBalance.fuelAndStandardWeights.p2')}</p>
			</div>

			<div className="mt-4">
				<TypographyH3>{t('weightAndBalance.cgLimits.heading')}</TypographyH3>

				<p className="mt-4">{t('weightAndBalance.cgLimits.p1')}</p>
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
