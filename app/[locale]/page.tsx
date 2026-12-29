import TypographyH1 from '@/components/TypographyH1';
import TypographyH2 from '@/components/TypographyH2';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import {
	type CalculatorCategory,
	calculatorCategories,
	calculators,
} from '@/constants/calculators';
import { featuredApps } from '@/constants/data';
import { loadMessages } from '@/i18n/messages';
import { Link } from '@/i18n/navigation';
import { filterCalculators, parseCategory, splitHighlight } from '@/lib/filterCalculators';
import { createPageMetadata, websiteStructuredData } from '@/lib/pageMetadata';
import { cn } from '@/lib/utils';
import { Coins, Dumbbell, ExternalLink, Percent, Plane, type LucideIcon } from 'lucide-react';
import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import CalculatorSearch from './CalculatorSearch';

const categoryIcons: Record<CalculatorCategory, LucideIcon> = {
	finance: Coins,
	aviation: Plane,
	fitness: Dumbbell,
	everyday: Percent,
};

// The size follows the column, so that the longest names (Kannattavuusrajalaskuri) stay on one line.
const cardTitleClass =
	'mb-2 pe-8 leading-snug text-[clamp(1rem,5vw,1.5rem)] sm:text-[clamp(1rem,2.7vw,1.5rem)]';

const SectionHeading = ({ children }: { children: React.ReactNode }) => {
	return (
		<div className="flex justify-center items-center my-6 gap-8 w-full">
			<div className="bg-primary-neutral h-[2px] grow w-full shrink" />
			<TypographyH2 className="whitespace-nowrap">{children}</TypographyH2>
			<div className="bg-primary-neutral h-[2px] grow w-full" />
		</div>
	);
};

export async function generateMetadata(): Promise<Metadata> {
	const t = await getTranslations('landing');

	return createPageMetadata({
		path: '/',
		locale: await getLocale(),
		title: t('homeTitle'),
		description: t('description'),
	});
}

export default async function page(props: {
	searchParams: Promise<{ q?: string; category?: string }>;
}) {
	const searchParams = await props.searchParams;
	const t = await getTranslations('landing');
	const tCalculators = await getTranslations('calculators');
	const { calculators: englishCalculators } = await loadMessages('en');

	const query = searchParams.q?.toLowerCase() || '';
	const selectedCategory = parseCategory(searchParams.category);

	const translatedCalculators = calculators.map((calculator) => ({
		...calculator,
		name: tCalculators(`${calculator.id}.name`),
		description: tCalculators(`${calculator.id}.description`),
		englishName: englishCalculators[calculator.id].name,
	}));

	const filteredCalculators = filterCalculators(translatedCalculators, query, selectedCategory);

	const highlightText = (
		content: string,
		query: string,
		Wrapper: React.ElementType,
		className?: string,
		highlightClassName?: string
	) => {
		return (
			<Wrapper className={className}>
				{splitHighlight(content, query).map((part, index) =>
					part.match ? (
						<span
							key={part.text + index}
							className={cn(
								'bg-primary text-secondary-foreground',
								highlightClassName
							)}
						>
							{part.text}
						</span>
					) : (
						part.text
					)
				)}
			</Wrapper>
		);
	};

	return (
		<>
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteStructuredData) }}
			/>

			<TypographyH1 className="mb-6">{t('title')}</TypographyH1>

			<CalculatorSearch filteredCound={filteredCalculators.length} />

			{calculatorCategories.map((category) => {
				const categoryCalculators = filteredCalculators.filter(
					(c) => c.category === category.value
				);

				if (categoryCalculators.length === 0) return null;

				return (
					<section key={category.value} className="w-full">
						<SectionHeading>
							{tCalculators(`categories.${category.value}`)}
						</SectionHeading>

						<div className="grid w-full gap-4 grid-cols-1 sm:grid-cols-2">
							{categoryCalculators.map((calculator) => {
								const Icon = categoryIcons[calculator.category];

								return (
									<Link
										key={`calculator-${calculator.url}`}
										href={`/${calculator.url}`}
										// No route has a loading.tsx, so prefetching them all wouldn't speed up a click.
										prefetch={false}
										className="p-4 hover:bg-muted focus-visible:bg-muted transition-all border-2 relative rounded-lg bg-card group"
									>
										<Card className="border-none group-hover:bg-muted group-focus-visible:bg-muted transition-all">
											{highlightText(
												calculator.name,
												query,
												TypographyH2,
												cardTitleClass
											)}

											<div className="absolute top-[20px] end-[20px]">
												<Icon
													className="w-[1.25rem] h-[1.25rem]"
													aria-hidden="true"
												/>
												<span className="sr-only">
													{t(`categoryCalculator.${category.value}`)}
												</span>
											</div>

											<Separator className="h-[2px]" />

											{highlightText(
												calculator.description,
												query,
												'p',
												'mt-4 text-neutral-700 dark:text-neutral-300',
												'font-semibold'
											)}
										</Card>
									</Link>
								);
							})}
						</div>
					</section>
				);
			})}

			<SectionHeading>{t('featuredApps')}</SectionHeading>

			<div className="grid w-full gap-4 grid-cols-1 sm:grid-cols-2">
				{featuredApps.map((app, i) => (
					<a
						key={`app-${i}`}
						className="p-4 hover:bg-muted focus-visible:bg-muted transition-all border-2 rounded-lg bg-card relative"
						href={`${app.url}`}
						rel="noreferrer"
						target="_blank"
					>
						<TypographyH2 className={cardTitleClass}>{app.name}</TypographyH2>

						<div className="absolute top-[20px] end-[20px]">
							<ExternalLink className="w-[1.25rem] h-[1.25rem] rtl:-scale-x-100" />
						</div>

						<Separator className="h-[2px]" />

						<p className="mt-4 text-neutral-700 dark:text-neutral-300">
							{t(`appDescriptions.${app.id}`)}
						</p>
					</a>
				))}
			</div>
		</>
	);
}
