import { z } from 'zod';
import {
	greaterThanZeroNumberFieldSchema,
	numberFieldSchema,
	positiveIntegerFieldSchema,
	positiveNumberFieldSchema,
	positiveNumberFieldSchemaWithMax,
	ValidationTranslator,
} from './shared';

export const createMarkupFormDataSchema = (t: ValidationTranslator) =>
	z.object({
		cost: positiveNumberFieldSchema(t, t('markup.fields.cost')),
		salesPrice: positiveNumberFieldSchema(t, t('markup.fields.salesPrice')),
	});

export const createBreakEvenPointFormDataSchema = (t: ValidationTranslator) =>
	z
		.object({
			fixedCosts: positiveNumberFieldSchema(t, t('breakEvenPoint.fields.fixedCosts')),
			variableCostPerUnit: positiveNumberFieldSchema(
				t,
				t('breakEvenPoint.fields.variableCostPerUnit')
			),
			pricePerUnit: positiveNumberFieldSchema(t, t('breakEvenPoint.fields.pricePerUnit')),
		})
		.superRefine((data, ctx) => {
			if (data.pricePerUnit <= data.variableCostPerUnit) {
				ctx.addIssue({
					message: t('breakEvenPoint.priceNotAboveVariableCost'),
					code: z.ZodIssueCode.custom,
					path: ['pricePerUnit'],
				});
			}
		});

export const createInvestmentTimeFormDataSchema = (t: ValidationTranslator) =>
	z
		.object({
			startingBalance: positiveNumberFieldSchema(
				t,
				t('investmentTime.fields.startingBalance')
			),
			endingBalance: positiveNumberFieldSchema(t, t('investmentTime.fields.endingBalance')),
			annualInterestRate: positiveNumberFieldSchema(
				t,
				t('investmentTime.fields.annualInterestRate')
			),
		})
		.superRefine((data, ctx) => {
			if (
				data.startingBalance >= data.endingBalance &&
				data.endingBalance > 0 &&
				data.startingBalance > 0
			) {
				ctx.addIssue({
					message: t('investmentTime.endingNotAboveStarting'),
					code: z.ZodIssueCode.custom,
					path: ['endingBalance'],
				});
				ctx.addIssue({
					message: t('investmentTime.startingNotBelowEnding'),
					code: z.ZodIssueCode.custom,
					path: ['startingBalance'],
				});
			}
		});

export const createPresentValueFormDataSchema = (t: ValidationTranslator) =>
	z.object({
		startingBalance: positiveNumberFieldSchema(t, t('presentValue.fields.startingBalance')),
		duration: positiveNumberFieldSchemaWithMax(t, t('presentValue.fields.duration'), 200),
		durationMultiplier: positiveNumberFieldSchema(
			t,
			t('presentValue.fields.durationMultiplier')
		),
		discountRate: positiveNumberFieldSchema(t, t('presentValue.fields.discountRate')),
	});

export const createAnnualizedReturnFormDataSchema = (t: ValidationTranslator) => {
	const duration = t('annualizedReturn.fields.duration');

	return z.object({
		startingBalance: greaterThanZeroNumberFieldSchema(
			t,
			t('annualizedReturn.fields.startingBalance')
		),
		endingBalance: positiveNumberFieldSchema(t, t('annualizedReturn.fields.endingBalance')),
		duration: greaterThanZeroNumberFieldSchema(t, duration).max(200, {
			message: t('generic.max', { field: duration, limit: '200' }),
		}),
		durationMultiplier: greaterThanZeroNumberFieldSchema(
			t,
			t('annualizedReturn.fields.durationMultiplier')
		),
	});
};

export const createCompoundInterestFormDataSchema = (t: ValidationTranslator) => {
	const contributionMultiplier = t('compoundInterest.fields.contributionMultiplier');

	return z.object({
		startingBalance: positiveNumberFieldSchema(t, t('compoundInterest.fields.startingBalance')),
		contribution: positiveNumberFieldSchema(t, t('compoundInterest.fields.contribution')),
		contributionMultiplier: z.coerce
			.number({
				required_error: t('generic.required', { field: contributionMultiplier }),
				invalid_type_error: t('generic.notNumber', { field: contributionMultiplier }),
			})
			.refine((value) => value === -1 || value === 1, {
				message: t('compoundInterest.invalidContributionMultiplier'),
			}),
		contributionFrequency: positiveNumberFieldSchema(
			t,
			t('compoundInterest.fields.contributionFrequency')
		),
		interestRate: positiveNumberFieldSchema(t, t('compoundInterest.fields.interestRate')),
		compoundFrequency: greaterThanZeroNumberFieldSchema(
			t,
			t('compoundInterest.fields.compoundFrequency')
		),
		duration: positiveNumberFieldSchemaWithMax(t, t('compoundInterest.fields.duration'), 200),
		durationMultiplier: positiveNumberFieldSchema(
			t,
			t('compoundInterest.fields.durationMultiplier')
		),
	});
};

export const createEventProbabilityFormDataSchema = (t: ValidationTranslator) => {
	const eventProbability = t('eventProbability.fields.eventProbabilityPercent');

	return z.object({
		eventProbabilityPercent: positiveNumberFieldSchema(t, eventProbability).max(100, {
			message: t('generic.max', { field: eventProbability, limit: '100' }),
		}),
		eventTries: positiveIntegerFieldSchema(t, t('eventProbability.fields.eventTries')),
	});
};

export const createPriceToEarningsRatioFormDataSchema = (t: ValidationTranslator) =>
	z.object({
		sharePrice: positiveNumberFieldSchema(t, t('priceToEarningsRatio.fields.sharePrice')),
		earningsPerShare: numberFieldSchema(t, t('priceToEarningsRatio.fields.earningsPerShare')),
	});

export const createDollarCostAverageFormDataSchema = (t: ValidationTranslator) =>
	z.object({
		initialInvestment: positiveNumberFieldSchema(
			t,
			t('dollarCostAverage.fields.initialInvestment')
		),
		sharePrice: greaterThanZeroNumberFieldSchema(t, t('dollarCostAverage.fields.sharePrice')),
		deposit: positiveNumberFieldSchema(t, t('dollarCostAverage.fields.deposit')),
		depositFrequency: greaterThanZeroNumberFieldSchema(
			t,
			t('dollarCostAverage.fields.depositFrequency')
		),
		interestRate: positiveNumberFieldSchema(t, t('dollarCostAverage.fields.interestRate')),
		compoundFrequency: greaterThanZeroNumberFieldSchema(
			t,
			t('dollarCostAverage.fields.compoundFrequency')
		),
		duration: positiveNumberFieldSchemaWithMax(t, t('dollarCostAverage.fields.duration'), 200),
		durationMultiplier: positiveNumberFieldSchema(
			t,
			t('dollarCostAverage.fields.durationMultiplier')
		),
	});

export const createEnterpriseValueFormDataSchema = (t: ValidationTranslator) =>
	z.object({
		sharePrice: positiveNumberFieldSchema(t, t('enterpriseValue.fields.sharePrice')),
		sharesOutstanding: positiveIntegerFieldSchema(
			t,
			t('enterpriseValue.fields.sharesOutstanding')
		),
		cash: positiveNumberFieldSchema(t, t('enterpriseValue.fields.cash')),
		debt: positiveNumberFieldSchema(t, t('enterpriseValue.fields.debt')),
	});

export const createLiquidationPriceFormDataSchema = (t: ValidationTranslator) =>
	z.object({
		entryPrice: greaterThanZeroNumberFieldSchema(t, t('liquidationPrice.fields.entryPrice')),
		leverageRatio: numberFieldSchema(t, t('liquidationPrice.fields.leverageRatio')).min(1, {
			message: t('liquidationPrice.leverageBelowOne'),
		}),
	});

export const createDividendYieldFormDataSchema = (t: ValidationTranslator) =>
	z.object({
		dividendAmount: positiveNumberFieldSchema(t, t('dividendYield.fields.dividendAmount')),
		distributionFrequency: positiveNumberFieldSchema(
			t,
			t('dividendYield.fields.distributionFrequency')
		),
		sharePrice: greaterThanZeroNumberFieldSchema(t, t('dividendYield.fields.sharePrice')),
	});
