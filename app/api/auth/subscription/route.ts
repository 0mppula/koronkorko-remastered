import { getAuthSession } from '@/app/actions/auth';
import { getValidationTranslator } from '@/i18n/server';
import db from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
	const session = await getAuthSession();
	const t = await getValidationTranslator();

	try {
		const userId = session?.user.id;

		if (!userId) {
			return NextResponse.json({ error: t('notAuthorized') }, { status: 401 });
		}

		const subscription = await db.subscription.findUnique({
			where: { userId },
			select: { plan: true, period: true },
		});

		return NextResponse.json({ data: subscription });
	} catch (error) {
		return NextResponse.json({ error: t('somethingWentWrong') }, { status: 500 });
	}
}
