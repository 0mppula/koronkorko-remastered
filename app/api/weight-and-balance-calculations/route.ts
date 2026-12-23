import { getAuthSession } from '@/app/actions/auth';
import { FREE_PLAN_CALCULATION_LIMIT } from '@/constants/data';
import { getValidationTranslator } from '@/i18n/server';
import db from '@/lib/db';
import { BASE_UNITS } from '@/lib/units';
import { createCalculationNameStringSchema, createWeightAndBalanceFormDataSchema } from '@/schemas';
import { NextResponse } from 'next/server';
import { ZodError } from 'zod';

export async function POST(req: Request) {
	const session = await getAuthSession();
	const body = await req.json();
	const t = await getValidationTranslator();

	try {
		if (!session) {
			return NextResponse.json({ error: t('notAuthorized') }, { status: 401 });
		}

		if (session?.user.plan === 'free') {
			const calcCount = await db.weightAndBalanceCalculation.count({
				where: {
					userId: session?.user.id,
				},
			});

			if (calcCount >= FREE_PLAN_CALCULATION_LIMIT) {
				return NextResponse.json(
					{
						error: t('calculationLimitReached'),
					},
					{ status: 400 }
				);
			}
		}

		const { stations, fuelType, maxTakeoffWeight } = createWeightAndBalanceFormDataSchema(
			BASE_UNITS,
			t
		).parse(body.formData);
		const name = createCalculationNameStringSchema(t).parse(body.name);

		const calculation = await db.weightAndBalanceCalculation.create({
			data: {
				name,
				formData: {
					// Listed explicitly so a form-only row id is never stored.
					stations: stations.map(({ name, type, weight, fuel, arm }) => ({
						name,
						type,
						weight: weight ?? undefined,
						fuel: fuel ?? undefined,
						arm,
					})),
					fuelType,
					maxTakeoffWeight: maxTakeoffWeight ?? undefined,
				},
				userId: session?.user.id,
			},
		});

		return NextResponse.json(calculation);
	} catch (error) {
		if (error instanceof ZodError) {
			return NextResponse.json({ error: error.issues[0].message }, { status: 400 });
		}

		return NextResponse.json({ error: t('somethingWentWrong') }, { status: 500 });
	}
}

export async function GET() {
	const session = await getAuthSession();
	const t = await getValidationTranslator();

	try {
		if (!session) {
			return NextResponse.json({ error: t('notAuthorized') }, { status: 401 });
		}

		const calculations = await db.weightAndBalanceCalculation.findMany({
			where: {
				userId: session?.user.id,
			},
		});

		return NextResponse.json(calculations);
	} catch (error) {
		return NextResponse.json({ error: t('somethingWentWrong') }, { status: 500 });
	}
}
