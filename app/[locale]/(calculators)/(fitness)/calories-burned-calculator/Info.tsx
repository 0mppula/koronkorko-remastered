import Formula from '@/components/Report/Formula';
import ReportSection from '@/components/Report/ReportSection';
import ReportSource from '@/components/Report/ReportSource';
import TypographyH3 from '@/components/TypographyH3';
import { fitnessActivities } from '@/constants/data';
import { getTranslations } from 'next-intl/server';

const Info = async () => {
	const t = await getTranslations('infoFitness');
	const tFitness = await getTranslations('fitness');
	const tCommon = await getTranslations('common');

	return (
		<ReportSection title={t('caloriesBurned.title')}>
			<p>{t('caloriesBurned.p1')}</p>

			<div className="mt-4">
				<TypographyH3>{t('caloriesBurned.whatIsAMet.heading')}</TypographyH3>

				<p className="mt-4">{t('caloriesBurned.whatIsAMet.p1')}</p>
			</div>

			<div className="mt-4">
				<TypographyH3>{t('caloriesBurned.formula.heading')}</TypographyH3>

				<p className="mt-4">{t('caloriesBurned.formula.p1')}</p>

				<ul className="my-4 ms-6 list-disc [&>li]:mt-2">
					<li>
						<Formula>{t('caloriesBurned.formula.item1')}</Formula>
					</li>
					<li>{t('caloriesBurned.formula.item2')}</li>
				</ul>

				<p>{t('caloriesBurned.formula.p2')}</p>
			</div>

			<div className="mt-4">
				<TypographyH3>{t('caloriesBurned.activities.heading')}</TypographyH3>

				<p className="mt-4">{t('caloriesBurned.activities.p1')}</p>

				<ul className="my-4 ms-6 list-disc [&>li]:mt-2">
					{fitnessActivities.map(({ value, met, compendiumCode }) => (
						<li key={value}>
							{t('caloriesBurned.activities.item', {
								activity: tFitness(`options.fitnessActivities.${value}`),
								met: met.toFixed(1),
								code: compendiumCode,
							})}
						</li>
					))}
				</ul>
			</div>

			<div className="mt-4">
				<TypographyH3>{t('accuracy')}</TypographyH3>

				<p className="mt-4">{t('caloriesBurned.accuracy.p1')}</p>
			</div>

			<p>{tCommon('disclaimers.fitness')}</p>

			<ReportSource
				href="https://pacompendium.com/"
				text="Compendium of Physical Activities"
			/>
		</ReportSection>
	);
};

export default Info;
