import ReportSection from '@/components/Report/ReportSection';
import ReportSource from '@/components/Report/ReportSource';
import TypographyH3 from '@/components/TypographyH3';
import { buttonVariants } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { getTranslations } from 'next-intl/server';

const Info = async () => {
	const t = await getTranslations('infoAviation');
	const tCommon = await getTranslations('common');

	return (
		<ReportSection title={t('descentPlanning.title')}>
			<p>{t('descentPlanning.p1')}</p>

			<div className="mt-4">
				<TypographyH3>{t('howItIsCalculated')}</TypographyH3>

				<p className="mt-4">{t('descentPlanning.howItIsCalculated.p1')}</p>

				<ul className="my-4 ml-6 list-disc [&>li]:mt-2">
					<li>{t('descentPlanning.howItIsCalculated.item1')}</li>
					<li>{t('descentPlanning.howItIsCalculated.item2')}</li>
					<li>{t('descentPlanning.howItIsCalculated.item3')}</li>
					<li>{t('descentPlanning.howItIsCalculated.item4')}</li>
				</ul>

				<p>{t('descentPlanning.howItIsCalculated.p2')}</p>
			</div>

			<div className="mt-4">
				<TypographyH3>{t('descentPlanning.examples.heading')}</TypographyH3>

				<ul className="my-4 ml-6 list-disc [&>li]:mt-2">
					<li>{t('descentPlanning.examples.item1')}</li>
					<li>{t('descentPlanning.examples.item2')}</li>
					<li>{t('descentPlanning.examples.item3')}</li>
				</ul>
			</div>

			<div className="mt-4">
				<TypographyH3>{t('descentPlanning.rulesOfThumb.heading')}</TypographyH3>

				<ul className="my-4 ml-6 list-disc [&>li]:mt-2">
					<li>{t('descentPlanning.rulesOfThumb.item1')}</li>
					<li>{t('descentPlanning.rulesOfThumb.item2')}</li>
					<li>{t('descentPlanning.rulesOfThumb.item3')}</li>
				</ul>

				<p>{t('descentPlanning.rulesOfThumb.p1')}</p>
			</div>

			<div className="mt-4">
				<TypographyH3>{t('descentPlanning.groundspeed.heading')}</TypographyH3>

				<p className="mt-4">
					{t.rich('descentPlanning.groundspeed.p1', {
						link: (chunks) => (
							<Link
								href="/time-speed-distance-calculator"
								className={cn(
									buttonVariants({ variant: 'link', size: 'sm' }),
									'inline p-0 h-auto whitespace-normal transition-none'
								)}
							>
								{chunks}
							</Link>
						),
					})}
				</p>
			</div>

			<p>{tCommon('disclaimers.aviation')}</p>

			<ReportSource
				href="https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/instrument_procedures_handbook"
				text="FAA Instrument Procedures Handbook"
			/>
		</ReportSection>
	);
};

export default Info;
