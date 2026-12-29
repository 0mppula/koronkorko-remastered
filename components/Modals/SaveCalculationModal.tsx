'use client';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { FREE_PLAN_CALCULATION_LIMIT } from '@/constants/data';
import { cn } from '@/lib/utils';
import { createCalculationNameFormDataSchema } from '@/schemas/shared';
import { ICalculationNameFormData, IHasFormDataAndName } from '@/types/calculations';
import { zodResolver } from '@hookform/resolvers/zod';
import { DialogTrigger } from '@radix-ui/react-dialog';
import { Save } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { FieldValues, useForm } from 'react-hook-form';
import { ImSpinner8 } from 'react-icons/im';
import { Form } from '../ui/form';

interface SaveCalculationModalProps<TCalculation> {
	isOpen: boolean;
	calculations?: TCalculation[] | null;
	handleClose: () => void;
	handleSave: (data: ICalculationNameFormData) => void;
	handleSaveUpdateStart: () => void;
	saveLoading: boolean;
}

const SaveCalculationModal = <
	TFormData extends FieldValues,
	TCalculation extends IHasFormDataAndName<TFormData>,
>({
	isOpen,
	calculations,
	handleClose,
	handleSave,
	handleSaveUpdateStart,
	saveLoading,
}: SaveCalculationModalProps<TCalculation>) => {
	const session = useSession();
	const t = useTranslations('common');
	const tValidation = useTranslations('validation');
	const schema = useMemo(() => createCalculationNameFormDataSchema(tValidation), [tValidation]);
	const form = useForm<ICalculationNameFormData>({
		resolver: zodResolver(schema),
		defaultValues: {
			name: '',
		},
	});

	const calculationCount = calculations?.length ?? 0;

	return (
		<Dialog
			open={isOpen}
			onOpenChange={(open) => {
				if (open) {
					form.reset();
				} else {
					handleClose();
				}
			}}
		>
			<Tooltip>
				<TooltipTrigger asChild>
					<DialogTrigger asChild>
						<Button
							onClick={handleSaveUpdateStart}
							variant="ghost"
							size="icon"
							className="h-8 w-8"
							disabled={session.status === 'loading'}
						>
							{saveLoading ? (
								<ImSpinner8 className="h-4 w-4 animate-spin" />
							) : (
								<Save className="h-4 w-4" aria-hidden />
							)}

							<span className="sr-only">{t('saveCalculation')}</span>
						</Button>
					</DialogTrigger>
				</TooltipTrigger>

				<TooltipContent>
					<p>{t('saveCalculation')}</p>
				</TooltipContent>
			</Tooltip>

			<DialogContent>
				<DialogHeader>
					<DialogTitle>{t('saveCalculationTitle')}</DialogTitle>
				</DialogHeader>

				<Form {...form}>
					<form onSubmit={form.handleSubmit(handleSave)} className="space-y-4">
						<FormField
							control={form.control}
							name="name"
							render={({ field }) => (
								<FormItem>
									<FormLabel>{t('calculationName')}</FormLabel>

									<FormControl>
										<Input
											placeholder={t('calculationName')}
											{...field}
											maxLength={30}
										/>
									</FormControl>

									{session.data?.user.plan !== 'premium' && (
										<FormDescription
											className={cn(
												'text-success',
												calculationCount >= FREE_PLAN_CALCULATION_LIMIT &&
													'text-destructive'
											)}
										>
											{t('savesLeft', {
												count:
													FREE_PLAN_CALCULATION_LIMIT -
														calculationCount ===
													0
														? 0
														: FREE_PLAN_CALCULATION_LIMIT -
															calculationCount,
											})}
										</FormDescription>
									)}
									<FormMessage />
								</FormItem>
							)}
						/>

						<div className="flex justify-center items-end gap-4">
							<Button
								onClick={handleClose}
								type="button"
								variant="secondary"
								className="basis-1/2"
							>
								{t('cancel')}
							</Button>

							<Button type="submit" className="basis-1/2" disabled={saveLoading}>
								{t('save')}
							</Button>
						</div>
					</form>
				</Form>
			</DialogContent>
		</Dialog>
	);
};

export default SaveCalculationModal;
