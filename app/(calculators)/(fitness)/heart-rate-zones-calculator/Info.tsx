import ReportSection from '@/components/Report/ReportSection';
import ReportSource from '@/components/Report/ReportSource';
import TypographyH3 from '@/components/TypographyH3';
import { getTranslations } from 'next-intl/server';

const Info = async () => {
	const t = await getTranslations('infoFitness');
	const tCommon = await getTranslations('common');

	return (
		<ReportSection title={t('heartRateZones.title')}>
			<p>{t('heartRateZones.p1')}</p>

			<div className="mt-4">
				<TypographyH3>{t('heartRateZones.maxHeartRate.heading')}</TypographyH3>

				<p className="mt-4">{t('heartRateZones.maxHeartRate.p1')}</p>
			</div>

			<div className="mt-4">
				<TypographyH3>{t('heartRateZones.zones.heading')}</TypographyH3>

				<p className="mt-4">{t('heartRateZones.zones.p1')}</p>
			</div>

			<div className="mt-4">
				<TypographyH3>{t('heartRateZones.heartRateReserve.heading')}</TypographyH3>

				<p className="mt-4">{t('heartRateZones.heartRateReserve.p1')}</p>

				<p className="mt-4">{t('heartRateZones.heartRateReserve.p2')}</p>
			</div>

			<p>{tCommon('disclaimers.fitness')}</p>

			<ReportSource href="https://en.wikipedia.org/wiki/Heart_rate" text="Wikipedia" />
		</ReportSection>
	);
};

export default Info;
