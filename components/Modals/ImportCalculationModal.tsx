'use client';

import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { FREE_PLAN_CALCULATION_LIMIT } from '@/constants/data';
import { cn } from '@/lib/utils';
import { IHasFormDataAndName } from '@/types/calculations';
import { FileDown, Trash } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import { Fragment } from 'react';
import { FieldValues } from 'react-hook-form';
import { Button } from '../ui/button';
import { Separator } from '../ui/separator';
import { Skeleton } from '../ui/skeleton';

interface ImportCalculationModalProps<TCalculation> {
	isOpen: boolean;
	calculations?: TCalculation[] | null;
	isLoading: boolean;
	handleDelete: (id: string) => void;
	handleImport: (calculation: TCalculation) => void;
	handleImportStart: () => void;
	closeImportModal: () => void;
}

const ImportCalculationModal = <
	TFormData extends FieldValues,
	TCalculation extends IHasFormDataAndName<TFormData>,
>({
	isOpen,
	calculations,
	isLoading,
	handleDelete,
	handleImport,
	handleImportStart,
	closeImportModal,
}: ImportCalculationModalProps<TCalculation>) => {
	const session = useSession();
	const t = useTranslations('common');

	const handleDeleteCalculation = (id: string) => {
		handleDelete(id);
	};

	const calculationCount = calculations?.length ?? 0;

	return (
		<Dialog
			open={isOpen}
			onOpenChange={(open) => {
				if (!open) {
					closeImportModal();
				}
			}}
		>
			<Tooltip>
				<TooltipTrigger asChild>
					<DialogTrigger asChild>
						<Button
							onClick={handleImportStart}
							variant="ghost"
							size="icon"
							className="h-8 w-8"
							disabled={session.status === 'loading'}
						>
							<FileDown className="h-4 w-4" aria-hidden />

							<span className="sr-only">{t('importCalculation')}</span>
						</Button>
					</DialogTrigger>
				</TooltipTrigger>

				<TooltipContent>
					<p>{t('importCalculation')}</p>
				</TooltipContent>
			</Tooltip>

			<DialogContent className="p-0">
				<DialogHeader className="p-6 pb-0">
					<DialogTitle>{t('importCalculationTitle')}</DialogTitle>
				</DialogHeader>

				<ScrollArea className="min-h-[min(calc(90svh-100px),272px)] max-h-[min(50svh,512px)] p-6 pt-0 rounded-md">
					<div
						className={cn(
							'text-sm mb-2 text-secondary',
							session.data?.user.plan !== 'premium' &&
								!isLoading &&
								calculationCount >= FREE_PLAN_CALCULATION_LIMIT &&
								'text-destructive'
						)}
					>
						<p>{t('calculationCount', { count: calculationCount })}</p>
					</div>

					{isLoading ? (
						<div className="flex flex-col gap-4">
							{Array.from({ length: 5 }).map((_, i) => (
								<Skeleton key={`markup-calculation-${i}`} className="h-8" />
							))}
						</div>
					) : calculations && calculations.length > 0 ? (
						<ul className="flex flex-col">
							{calculations.map((calculation) => (
								<Fragment key={calculation.id}>
									<li className="flex items-center gap-x-4 gap-y-2 flex-wrap justify-between">
										<div className="flex overflow-hidden w-56 xs:w-auto">
											<bdi className="truncate">{calculation.name}</bdi>
										</div>

										<div className="flex gap-2 pe-1">
											<Tooltip>
												<TooltipTrigger asChild>
													<Button
														onClick={() => handleImport(calculation)}
														variant="ghost"
														size="icon"
														className="h-8 w-8"
													>
														<FileDown className="h-4 w-4" aria-hidden />

														<span className="sr-only">
															{t('importNamed', {
																name: calculation.name,
															})}
														</span>
													</Button>
												</TooltipTrigger>

												<TooltipContent>
													<p>{t('importCalculation')}</p>
												</TooltipContent>
											</Tooltip>

											<Tooltip>
												<TooltipTrigger asChild>
													<Button
														onClick={() =>
															handleDeleteCalculation(calculation.id)
														}
														variant="ghost"
														size="icon"
														className="h-8 w-8 hover:text-destructive"
													>
														<Trash className="h-4 w-4" aria-hidden />

														<span className="sr-only">
															{t('deleteNamed', {
																name: calculation.name,
															})}
														</span>
													</Button>
												</TooltipTrigger>

												<TooltipContent>
													<p>{t('deleteCalculation')}</p>
												</TooltipContent>
											</Tooltip>
										</div>
									</li>

									<Separator className="h-[1px] my-2" />
								</Fragment>
							))}
						</ul>
					) : (
						<p>{t('noSavedCalculations')}</p>
					)}
				</ScrollArea>
			</DialogContent>
		</Dialog>
	);
};

export default ImportCalculationModal;
