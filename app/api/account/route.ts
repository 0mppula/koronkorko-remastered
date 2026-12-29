import { deleteAccount, getAccount } from '@/lib/account';
import { errorResponse, handleRequest, readJsonBody } from '@/lib/api/handleRequest';
import { createDeleteAccountSchema } from '@/schemas';
import { NextResponse } from 'next/server';

export const GET = () =>
	handleRequest(async ({ user }) => NextResponse.json(await getAccount(user.id)));

export const DELETE = (req: Request) =>
	handleRequest(async ({ user, t }) => {
		createDeleteAccountSchema(t).parse(await readJsonBody(req));

		return (await deleteAccount(user.id))
			? new Response(null, { status: 204 })
			: errorResponse(t('account.subscriptionRunning'), 409);
	});
