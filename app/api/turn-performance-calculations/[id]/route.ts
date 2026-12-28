import { getAuthSession } from '@/app/actions/auth';
import { getValidationTranslator } from '@/i18n/server';
import db from '@/lib/db';
import { BASE_UNITS } from '@/lib/units';
import { createCalculationNameStringSchema, createTurnPerformanceFormDataSchema } from '@/schemas';
import { ICalculationNameString, ITurnPerformanceFormData } from '@/types/calculations';
import { NextResponse } from 'next/server';
import { ZodError } from 'zod';

export const PUT = async (req: Request, props: { params: Promise<{ id: string }> }) => {
	const params = await props.params;
	const session = await getAuthSession();
	const body = await req.json();
	const calculationId = params.id;
	const t = await getValidationTranslator();

	try {
		if (!session) {
			return NextResponse.json({ error: t('notAuthorized') }, { status: 401 });
		}

		let formData: ITurnPerformanceFormData | undefined;
		let name: ICalculationNameString | undefined;

		if (body.formData) {
			formData = createTurnPerformanceFormDataSchema(BASE_UNITS, t).parse(body.formData);
		}

		if (body.name) {
			name = createCalculationNameStringSchema(t).parse(body.name);
		}

		const calculation = await db.turnPerformanceCalculation.update({
			where: {
				id: calculationId as string,
				userId: session?.user.id,
			},
			// Replaces the whole formData, so a removed stall speed is removed from the document.
			data: { formData, name },
		});

		return NextResponse.json(calculation);
	} catch (error) {
		if (error instanceof ZodError) {
			return NextResponse.json({ error: error.issues[0].message }, { status: 400 });
		}

		return NextResponse.json({ error: t('somethingWentWrong') }, { status: 500 });
	}
};

export const DELETE = async (_: Request, props: { params: Promise<{ id: string }> }) => {
	const params = await props.params;
	const session = await getAuthSession();
	const calculationId = params.id;
	const t = await getValidationTranslator();

	try {
		if (!session) {
			return NextResponse.json({ error: t('notAuthorized') }, { status: 401 });
		}

		const calculation = await db.turnPerformanceCalculation.delete({
			where: {
				id: calculationId as string,
				userId: session?.user.id,
			},
		});

		return NextResponse.json(calculation);
	} catch (error) {
		return NextResponse.json({ error: t('somethingWentWrong') }, { status: 500 });
	}
};
