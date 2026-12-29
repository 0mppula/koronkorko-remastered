import ReportSection from '@/components/Report/ReportSection';
import ReportSource from '@/components/Report/ReportSource';
import TypographyH3 from '@/components/TypographyH3';
import { percentageKinds } from '@/constants/data';
import { getTranslations } from 'next-intl/server';

const Info = async () => {
	const t = await getTranslations('infoEveryday');
	const tEveryday = await getTranslations('everyday');
	const tCommon = await getTranslations('common');

	return (
		<ReportSection title={t('percentage.title')}>
			<p>{t('percentage.p1')}</p>

			<div className="mt-4">
				<TypographyH3>{t('percentage.formulas.heading')}</TypographyH3>

				<ul className="my-4 ms-6 list-disc [&>li]:mt-2">
					{percentageKinds.map(({ value }) => (
						<li key={value}>
							<span className="font-semibold">
								{tEveryday(`options.percentageKinds.${value}`)}
							</span>{' '}
							{t(`percentage.formulas.${value}`)}
						</li>
					))}
				</ul>

				<p>{t('percentage.formulas.negativeAndZero')}</p>
			</div>

			<div className="mt-4">
				<TypographyH3>{t('percentage.percentagePoints.heading')}</TypographyH3>

				<p className="mt-4">{t('percentage.percentagePoints.p1')}</p>
			</div>

			<div className="mt-4">
				<TypographyH3>{t('percentage.undo.heading')}</TypographyH3>

				<p className="mt-4">{t('percentage.undo.p1')}</p>
			</div>

			<p>{tCommon('disclaimers.everyday')}</p>

			<ReportSource href="https://en.wikipedia.org/wiki/Percentage" text="Wikipedia" />
		</ReportSection>
	);
};

export default Info;
