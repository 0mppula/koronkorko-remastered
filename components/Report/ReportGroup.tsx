import { cn } from '@/lib/utils';
import ReportValue from './ReportValue';

interface ReportGroupProps {
	header: string;
	value: string;
	fullWidth?: boolean;
}

const ReportGroup = ({ header, value, fullWidth = false }: ReportGroupProps) => {
	return (
		<div
			className={cn(
				'min-w-0 grow shrink basis-full sm:basis-[calc(50%-1rem/2)] justify-start',
				fullWidth && 'sm:basis-full'
			)}
		>
			<h3 className="text-xl font-semibold mb-2 text-neutral-700 dark:text-neutral-300">
				{header}
			</h3>

			<h4 className="scroll-m-20 text-3xl max-[374px]:text-2xl font-bold transition-colors first:mt-0 sm:max-w-[672px] break-words sm:break-keep">
				<ReportValue>{value}</ReportValue>
			</h4>
		</div>
	);
};

export default ReportGroup;
