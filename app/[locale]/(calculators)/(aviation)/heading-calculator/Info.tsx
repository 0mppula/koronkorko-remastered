import ReportSection from '@/components/Report/ReportSection';
import ReportSource from '@/components/Report/ReportSource';
import TypographyH3 from '@/components/TypographyH3';
import { buttonVariants } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { getTranslations } from 'next-intl/server';

const linkClassName = cn(
	buttonVariants({ variant: 'link', size: 'sm' }),
	'inline p-0 h-auto whitespace-normal transition-none'
);

const Info = async () => {
	const t = await getTranslations('infoAviation');
	const tCommon = await getTranslations('common');

	return (
		<ReportSection title={t('heading.title')}>
			<p>{t('heading.p1')}</p>

			<div className="mt-4">
				<TypographyH3>{t('heading.trueHeading.heading')}</TypographyH3>

				<p className="mt-4">
					{t.rich('heading.trueHeading.p1', {
						link: (chunks) => (
							<Link href="/wind-triangle-calculator" className={linkClassName}>
								{chunks}
							</Link>
						),
					})}
				</p>
			</div>

			<div className="mt-4">
				<TypographyH3>{t('heading.variation.heading')}</TypographyH3>

				<p className="mt-4">{t('heading.variation.p1')}</p>
				<p className="mt-4">{t('heading.variation.p2')}</p>
			</div>

			<div className="mt-4">
				<TypographyH3>{t('heading.deviation.heading')}</TypographyH3>

				<p className="mt-4">{t('heading.deviation.p1')}</p>
				<p className="mt-4">{t('heading.deviation.p2')}</p>
			</div>

			<div className="mt-4">
				<TypographyH3>{t('heading.windDirection.heading')}</TypographyH3>

				<p className="mt-4">
					{t.rich('heading.windDirection.p1', {
						link: (chunks) => (
							<Link href="/crosswind-calculator" className={linkClassName}>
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
