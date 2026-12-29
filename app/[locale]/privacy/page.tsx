import CalculatorContainer from '@/components/Form/CalculatorContainer';
import ReportSection from '@/components/Report/ReportSection';
import TypographyH1 from '@/components/TypographyH1';
import { company, defaultLocale, privacyUpdatedAt } from '@/constants/data';
import { Link } from '@/i18n/navigation';
import { createPageMetadata } from '@/lib/pageMetadata';
import { Metadata } from 'next';
import { getFormatter, getLocale, getTranslations } from 'next-intl/server';

const accountItems = [
	'profile',
	'signIn',
	'preferences',
	'calculations',
	'consents',
	'premium',
] as const;
const browserItems = ['visit', 'signIn', 'language', 'storage'] as const;
const reasonItems = ['service', 'healthValues', 'consents', 'payments', 'statistics'] as const;
const otherItems = ['vercel', 'mongodb', 'signIn', 'stripe'] as const;
const retentionItems = ['calculations', 'account', 'payments'] as const;

interface PrivacySectionProps {
	title: string;
	children: React.ReactNode;
}

const PrivacySection = ({ title, children }: PrivacySectionProps) => (
	<ReportSection title={title}>
		<div className="w-full space-y-4">{children}</div>
	</ReportSection>
);

const PrivacyList = ({ items }: { items: string[] }) => (
	<ul className="ms-6 list-disc [&>li]:mt-2">
		{items.map((item) => (
			<li key={item}>{item}</li>
		))}
	</ul>
);

export async function generateMetadata(): Promise<Metadata> {
	const t = await getTranslations('infoPrivacy');

	return createPageMetadata({
		path: '/privacy',
		locale: await getLocale(),
		title: t('title'),
		description: t('intro'),
	});
}

const page = async () => {
	const t = await getTranslations('infoPrivacy');
	const locale = await getLocale();
	const format = await getFormatter();

	// A calendar date, so it is read and shown in the same time zone.
	const updatedAt = format.dateTime(new Date(privacyUpdatedAt), {
		dateStyle: 'long',
		timeZone: 'UTC',
	});

	return (
		<>
			<TypographyH1>{t('title')}</TypographyH1>

			<CalculatorContainer>
				<div className="space-y-4">
					<p>{t('intro')}</p>

					<p>{t('updated', { date: updatedAt })}</p>

					{locale !== defaultLocale && <p>{t('translationNote')}</p>}
				</div>

				<PrivacySection title={t('responsible.title')}>
					<p>
						{t('responsible.company', {
							company: company.name,
							businessId: company.businessId,
						})}
					</p>
				</PrivacySection>

				<PrivacySection title={t('withoutAccount.title')}>
					<p>{t('withoutAccount.p1')}</p>

					<p>{t('withoutAccount.p2')}</p>
				</PrivacySection>

				<PrivacySection title={t('account.title')}>
					<PrivacyList items={accountItems.map((item) => t(`account.items.${item}`))} />

					<p>
						{t.rich('account.p1', {
							link: (chunks) => (
								<Link
									href="/account"
									className="underline hover:text-primary dark:hover:text-primary"
								>
									{chunks}
								</Link>
							),
						})}
					</p>
				</PrivacySection>

				<PrivacySection title={t('health.title')}>
					<p>{t('health.p1')}</p>

					<p>{t('health.p2')}</p>
				</PrivacySection>

				<PrivacySection title={t('browser.title')}>
					<p>{t('browser.p1')}</p>

					<PrivacyList items={browserItems.map((item) => t(`browser.items.${item}`))} />
				</PrivacySection>

				<PrivacySection title={t('statistics.title')}>
					<p>{t('statistics.p1')}</p>

					<p>{t('statistics.p2')}</p>
				</PrivacySection>

				<PrivacySection title={t('reasons.title')}>
					<PrivacyList items={reasonItems.map((item) => t(`reasons.items.${item}`))} />
				</PrivacySection>

				<PrivacySection title={t('others.title')}>
					<PrivacyList items={otherItems.map((item) => t(`others.items.${item}`))} />

					<p>{t('others.p1')}</p>

					<p>{t('others.p2')}</p>
				</PrivacySection>

				<PrivacySection title={t('retention.title')}>
					<PrivacyList
						items={retentionItems.map((item) => t(`retention.items.${item}`))}
					/>
				</PrivacySection>
			</CalculatorContainer>
		</>
	);
};

export default page;
