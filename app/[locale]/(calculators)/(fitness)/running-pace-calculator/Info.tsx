import ReportSection from '@/components/Report/ReportSection';
import ReportSource from '@/components/Report/ReportSource';
import TypographyH3 from '@/components/TypographyH3';
import { getTranslations } from 'next-intl/server';

const Info = async () => {
	const t = await getTranslations('infoFitness');
	const tCommon = await getTranslations('common');

	return (
		<ReportSection title={t('runningPace.title')}>
			<p>{t('runningPace.p1')}</p>

			<div className="mt-4">
				<TypographyH3>{t('runningPace.howItIsCalculated.heading')}</TypographyH3>

				<p className="mt-4">{t('runningPace.howItIsCalculated.p1')}</p>

				<ul className="my-4 ml-6 list-disc [&>li]:mt-2">
					<li>{t('runningPace.howItIsCalculated.item1')}</li>

					<li>{t('runningPace.howItIsCalculated.item2')}</li>

					<li>{t('runningPace.howItIsCalculated.item3')}</li>
				</ul>

				<p>{t('runningPace.howItIsCalculated.p2')}</p>
			</div>

			<div className="mt-4">
				<TypographyH3>{t('runningPace.kilometresAndMiles.heading')}</TypographyH3>

				<p className="mt-4">{t('runningPace.kilometresAndMiles.p1')}</p>
			</div>

			<p>{tCommon('disclaimers.fitness')}</p>

			<ReportSource
				href="https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b9"
				text="NIST Guide to the SI, Appendix B.9"
			/>
		</ReportSection>
	);
};

export default Info;
