import Formula from '@/components/Report/Formula';
import ReportSection from '@/components/Report/ReportSection';
import ReportSource from '@/components/Report/ReportSource';
import TypographyH3 from '@/components/TypographyH3';
import { getTranslations } from 'next-intl/server';

const Info = async () => {
	const t = await getTranslations('infoAviation');
	const tCommon = await getTranslations('common');

	return (
		<ReportSection title={t('windTriangle.title')}>
			<p>{t('windTriangle.p1')}</p>

			<div className="mt-4">
				<TypographyH3>{t('keyTerms')}</TypographyH3>

				<ul className="my-4 ms-6 list-disc [&>li]:mt-2">
					<li>{t('windTriangle.keyTerms.item1')}</li>
					<li>{t('windTriangle.keyTerms.item2')}</li>
					<li>{t('windTriangle.keyTerms.item3')}</li>
				</ul>
			</div>

			<div className="mt-4">
				<TypographyH3>{t('howItIsCalculated')}</TypographyH3>

				<p className="mt-4">{t('windTriangle.howItIsCalculated.p1')}</p>

				<ul className="my-4 ms-6 list-disc [&>li]:mt-2">
					<li>
						<Formula>{t('windTriangle.howItIsCalculated.item1')}</Formula>
					</li>
					<li>
						<Formula>{t('windTriangle.howItIsCalculated.item2')}</Formula>
					</li>
					<li>
						<Formula>{t('windTriangle.howItIsCalculated.item3')}</Formula>
					</li>
				</ul>

				<p>{t('windTriangle.howItIsCalculated.p2')}</p>
				<p className="mt-4">{t('windTriangle.howItIsCalculated.p3')}</p>
			</div>

			<div className="mt-4">
				<TypographyH3>{t('enteringTheInputs')}</TypographyH3>

				<ul className="my-4 ms-6 list-disc [&>li]:mt-2">
					<li>{t('windTriangle.enteringTheInputs.item1')}</li>
					<li>{t('windTriangle.enteringTheInputs.item2')}</li>
				</ul>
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
