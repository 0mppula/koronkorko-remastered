import { getAuthSession } from '@/app/actions/auth';
import { getValidationTranslator } from '@/i18n/server';
import { isRecord } from '@/lib/units';
import type { ValidationTranslator } from '@/schemas';
import { Plan, Prisma } from '@prisma/client';
import { NextResponse } from 'next/server';
import { ZodError } from 'zod';

const MAX_BODY_BYTES = 64 * 1024;

export interface RequestContext {
	user: { id: string; plan?: Plan };
	t: ValidationTranslator;
}

class InvalidBodyError extends Error {
	constructor(readonly status: 400 | 413) {
		super('Invalid request body');
	}
}

export const errorResponse = (error: string, status: number): Response =>
	NextResponse.json({ error }, { status });

// Empty, so that it doesn't tell a missing record from one of another user.
export const notFoundResponse = (): Response => new Response(null, { status: 404 });

// Prisma throws for ids in any other form.
export const isRecordId = (id: unknown): id is string =>
	typeof id === 'string' && /^[0-9a-f]{24}$/i.test(id);

// Only inside handleRequest, which answers for a body that is too large or not a JSON object.
export const readJsonBody = async (req: Request): Promise<Record<string, unknown>> => {
	const bytes = await req.arrayBuffer();

	if (bytes.byteLength > MAX_BODY_BYTES) throw new InvalidBodyError(413);

	let body: unknown;

	try {
		body = JSON.parse(new TextDecoder().decode(bytes));
	} catch {
		throw new InvalidBodyError(400);
	}

	if (!isRecord(body)) throw new InvalidBodyError(400);

	return body;
};

// Runs a route handler for the signed-in user and turns errors into answers in their language.
export const handleRequest = async (
	run: (context: RequestContext) => Promise<Response>
): Promise<Response> => {
	const t = await getValidationTranslator();

	try {
		const session = await getAuthSession();
		const user = session?.user;

		// Prisma drops undefined filters, so a query without a user id would reach every
		// user's records.
		if (!isRecordId(user?.id)) return errorResponse(t('notAuthorized'), 401);

		return await run({ user: { id: user.id, plan: user.plan }, t });
	} catch (error) {
		if (error instanceof InvalidBodyError) {
			return errorResponse(t('invalidRequestBody'), error.status);
		}

		if (error instanceof ZodError) {
			return errorResponse(error.issues[0].message, 400);
		}

		// Prisma's code for a record that doesn't exist, or doesn't match the where.
		if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
			return notFoundResponse();
		}

		return errorResponse(t('somethingWentWrong'), 500);
	}
};
