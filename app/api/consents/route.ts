import { getRequestLocale } from '@/i18n/server';
import { handleRequest, readJsonBody } from '@/lib/api/handleRequest';
import { giveConsent, withdrawConsent } from '@/lib/consent';
import { createConsentSchema } from '@/schemas';
import { NextResponse } from 'next/server';

export const POST = (req: Request) =>
	handleRequest(async ({ user, t }) => {
		const { kind } = createConsentSchema(t).parse(await readJsonBody(req));

		return NextResponse.json(await giveConsent(user.id, kind, await getRequestLocale()));
	});

export const DELETE = (req: Request) =>
	handleRequest(async ({ user, t }) => {
		const { kind } = createConsentSchema(t).parse(await readJsonBody(req));

		await withdrawConsent(user.id, kind);

		return new Response(null, { status: 204 });
	});
