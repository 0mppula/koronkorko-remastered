import TypographyH2 from '@/components/TypographyH2';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import ReportSpinner from '../Spinners/ReportSpinner';

interface ReportSectionProps extends React.HTMLAttributes<HTMLDivElement> {
	title?: string;
	children: React.ReactNode;
	isLoading?: boolean;
}

const ReportSection = ({
	title: titleProp,
	children,
	isLoading = false,
	className,
	...props
}: ReportSectionProps) => {
	const t = useTranslations('common');
	const title = titleProp ?? t('summary');

	return (
		<section
			{...props}
			className={cn('mt-10', className)}
			id={title.toLowerCase().replaceAll(' ', '-')}
		>
			<TypographyH2 className="mb-3 leading-tight text-[clamp(1.25rem,6.6vw,1.875rem)]">
				{title}
			</TypographyH2>

			<Separator className="h-[2px] bg-primary dark:bg-primary" />

			{isLoading ? (
				<ReportSpinner />
			) : (
				<div className="w-full py-4 flex flex-wrap items-center gap-4">{children}</div>
			)}
		</section>
	);
};

export default ReportSection;
