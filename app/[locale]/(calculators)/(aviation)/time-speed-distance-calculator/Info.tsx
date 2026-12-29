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
		<ReportSection title={t('timeSpeedDistance.title')}>
			<p>{t('timeSpeedDistance.p1')}</p>

			<div className="mt-4">
				<TypographyH3>{t('howItIsCalculated')}</TypographyH3>

				<p className="mt-4">{t('timeSpeedDistance.howItIsCalculated.p1')}</p>

				<ul className="my-4 ml-6 list-disc [&>li]:mt-2">
					<li>{t('timeSpeedDistance.howItIsCalculated.item1')}</li>
					<li>{t('timeSpeedDistance.howItIsCalculated.item2')}</li>
					<li>{t('timeSpeedDistance.howItIsCalculated.item3')}</li>
				</ul>

				<p>{t('timeSpeedDistance.howItIsCalculated.p2')}</p>
			</div>

			<div className="mt-4">
				<TypographyH3>{t('timeSpeedDistance.groundspeed.heading')}</TypographyH3>

				<p className="mt-4">
					{t.rich('timeSpeedDistance.groundspeed.p1', {
						link: (chunks) => (
							<Link
								href="/wind-triangle-calculator"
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
				href="https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/phak"
				text="FAA Pilot's Handbook of Aeronautical Knowledge"
			/>
		</ReportSection>
	);
};

export default Info;
