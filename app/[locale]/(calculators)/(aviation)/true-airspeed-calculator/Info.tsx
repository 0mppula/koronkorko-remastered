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
		<ReportSection title={t('trueAirspeed.title')}>
			<p>{t('trueAirspeed.p1')}</p>

			<div className="mt-4">
				<TypographyH3>{t('keyTerms')}</TypographyH3>

				<ul className="my-4 ml-6 list-disc [&>li]:mt-2">
					<li>{t('trueAirspeed.keyTerms.item1')}</li>
					<li>{t('trueAirspeed.keyTerms.item2')}</li>

					<li>
						{t.rich('trueAirspeed.keyTerms.item3', {
							link: (chunks) => (
								<Link
									href="/density-altitude-calculator"
									className={cn(
										buttonVariants({ variant: 'link', size: 'sm' }),
										'inline p-0 h-auto whitespace-normal transition-none'
									)}
								>
									{chunks}
								</Link>
							),
						})}
					</li>

					<li>{t('trueAirspeed.keyTerms.item4')}</li>
				</ul>
			</div>

			<div className="mt-4">
				<TypographyH3>{t('howItIsCalculated')}</TypographyH3>

				<p className="mt-4">{t('trueAirspeed.howItIsCalculated.p1')}</p>

				<ul className="my-4 ml-6 list-disc [&>li]:mt-2">
					<li>{t('trueAirspeed.howItIsCalculated.item1')}</li>
					<li>{t('trueAirspeed.howItIsCalculated.item2')}</li>
					<li>{t('trueAirspeed.howItIsCalculated.item3')}</li>
					<li>{t('trueAirspeed.howItIsCalculated.item4')}</li>
				</ul>

				<p>{t('trueAirspeed.howItIsCalculated.p2')}</p>
				<p className="mt-4">{t('trueAirspeed.howItIsCalculated.p3')}</p>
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
