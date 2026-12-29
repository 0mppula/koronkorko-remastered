import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import React from 'react';
import { buttonVariants } from '../ui/button';

interface ReportSourceProps extends React.HTMLAttributes<HTMLParagraphElement> {
	href: string;
	text: string;
}

const ReportSource = ({ href, text, className, ...props }: ReportSourceProps) => {
	const t = useTranslations('common');

	return (
		<p {...props} className={cn('ml-auto', className)}>
			{t('learnMoreAt')}{' '}
			<a
				className={cn(
					buttonVariants({
						variant: 'link',
						size: 'sm',
					}),
					'inline p-0 h-auto whitespace-normal transition-none'
				)}
				href={href}
				target="_blank"
				rel="noopener noreferrer"
			>
				{text}
			</a>
		</p>
	);
};

export default ReportSource;
