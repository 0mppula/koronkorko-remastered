import Formula from '@/components/Report/Formula';
import ReportSection from '@/components/Report/ReportSection';
import ReportSource from '@/components/Report/ReportSource';
import TypographyH3 from '@/components/TypographyH3';
import { getTranslations } from 'next-intl/server';

const Info = async () => {
	const t = await getTranslations('infoFitness');
	const tCommon = await getTranslations('common');

	return (
		<ReportSection title={t('oneRepMax.title')}>
			<p>{t('oneRepMax.p1')}</p>

			<div className="mt-4">
				<TypographyH3>{t('oneRepMax.formulas.heading')}</TypographyH3>

				<ul className="mt-4 list-disc ps-6 space-y-2">
					<li>
						<Formula>{t('oneRepMax.formulas.item1')}</Formula>
					</li>
					<li>
						<Formula>{t('oneRepMax.formulas.item2')}</Formula>
					</li>
				</ul>

				<p className="mt-4">{t('oneRepMax.formulas.p1')}</p>
			</div>

			<div className="mt-4">
				<TypographyH3>{t('oneRepMax.trainingLoads.heading')}</TypographyH3>

				<p className="mt-4">{t('oneRepMax.trainingLoads.p1')}</p>
			</div>

			<div className="mt-4">
				<TypographyH3>{t('accuracy')}</TypographyH3>

				<p className="mt-4">{t('oneRepMax.accuracy.p1')}</p>
			</div>

			<p>{tCommon('disclaimers.fitness')}</p>

			<ReportSource
				href="https://en.wikipedia.org/wiki/One-repetition_maximum"
				text="Wikipedia"
			/>
		</ReportSection>
	);
};

export default Info;
