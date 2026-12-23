import { getAuthSession } from '@/app/actions/auth';
import { getValidationTranslator } from '@/i18n/server';
import db from '@/lib/db';
import { createUserPreferencesSchema } from '@/schemas';
import { NextResponse } from 'next/server';
import { ZodError } from 'zod';

export async function PUT(req: Request) {
	const session = await getAuthSession();
	const t = await getValidationTranslator();

	try {
		if (!session) {
			return NextResponse.json({ error: t('notAuthorized') }, { status: 401 });
		}

		const body: unknown = await req.json().catch(() => null);

		if (body === null) {
			return NextResponse.json({ error: t('invalidRequestBody') }, { status: 400 });
		}

		const preferences = createUserPreferencesSchema(t).parse(body);

		const db_user = await db.user.update({
			where: { id: session?.user.id },
			data: { preferences },
		});

		return NextResponse.json({ data: db_user });
	} catch (error) {
		if (error instanceof ZodError) {
			return NextResponse.json({ error: error.issues[0].message }, { status: 400 });
		}

		return NextResponse.json({ error: t('somethingWentWrong') }, { status: 500 });
	}
}
