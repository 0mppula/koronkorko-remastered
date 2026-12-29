import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { ArrowLeft } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { buttonVariants } from '../ui/button';

interface BackButtonProps {
	href?: string;
}

const BackButton = async ({ href = '/' }: BackButtonProps) => {
	const t = await getTranslations('common');

	return (
		<div className="w-full mb-1">
			<Link
				href={href}
				className={cn(
					'px-1',
					buttonVariants({
						variant: 'link',
						size: 'sm',
					})
				)}
			>
				<ArrowLeft className="me-2 h-4 w-4 rtl:-scale-x-100" aria-hidden />
				<span aria-hidden>{t('calculators')}</span>
				<span className="sr-only">{t('backToCalculators')}</span>
			</Link>
		</div>
	);
};

export default BackButton;
