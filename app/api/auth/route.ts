import { getAuthSession } from '@/app/actions/auth';
import { getValidationTranslator } from '@/i18n/server';
import db from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
	const session = await getAuthSession();
	const t = await getValidationTranslator();

	try {
		const id = session?.user.id;

		if (!id) {
			return NextResponse.json({ error: t('notAuthorized') }, { status: 401 });
		}

		const db_user = await db.user.findUnique({ where: { id } });

		return NextResponse.json({ data: db_user });
	} catch (error) {
		return NextResponse.json({ error: t('somethingWentWrong') }, { status: 500 });
	}
}
