import { Prisma } from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { getAuthSession } from '@/app/actions/auth';
import {
	errorResponse,
	handleRequest,
	isRecordId,
	notFoundResponse,
	readJsonBody,
} from './handleRequest';

const { localeCookie } = vi.hoisted(() => ({
	localeCookie: { value: undefined as string | undefined },
}));

vi.mock('next/headers', () => ({
	cookies: async () => ({
		get: (name: string) =>
			localeCookie.value === undefined ? undefined : { name, value: localeCookie.value },
	}),
	headers: async () => new Headers(),
}));

vi.mock('@/app/actions/auth', () => ({ getAuthSession: vi.fn() }));

type Session = Awaited<ReturnType<typeof getAuthSession>>;

const USER_ID = 'a'.repeat(24);
const MAX_BODY_BYTES = 65_536;

const mockSession = (session: { user: { id?: string; plan?: string } } | null) =>
	vi.mocked(getAuthSession).mockResolvedValue(session as Session);

const failWith = (error: unknown) => () => Promise.reject(error);

const prismaError = (code: string) =>
	new Prisma.PrismaClientKnownRequestError('Failed', { code, clientVersion: 'test' });

beforeEach(() => {
	localeCookie.value = undefined;
	mockSession({ user: { id: USER_ID, plan: 'free' } });
});

describe('handleRequest', () => {
	it.each([
		['signed out', null],
		['without a user id', { user: { plan: 'premium' } }],
		['with an empty user id', { user: { id: '' } }],
		['with a user id that is too short', { user: { id: 'user1' } }],
		['with a user id that is too long', { user: { id: 'a'.repeat(25) } }],
	])('answers 401 and runs nothing when %s', async (_, session) => {
		mockSession(session);
		const run = vi.fn();

		const response = await handleRequest(run);

		expect(response.status).toBe(401);
		expect(await response.json()).toEqual({ error: 'Not Authorized' });
		expect(run).not.toHaveBeenCalled();
	});

	it("passes the user's id and plan and returns the answer", async () => {
		const response = await handleRequest(async ({ user }) => Response.json(user));

		expect(response.status).toBe(200);
		expect(await response.json()).toEqual({ id: USER_ID, plan: 'free' });
	});

	it('answers 400 with the first issue of a ZodError', async () => {
		const schema = z.object({
			cost: z.number({ required_error: 'Cost is required' }),
			name: z.string({ required_error: 'Name is required' }),
		});

		const response = await handleRequest(async () => Response.json(schema.parse({})));

		expect(response.status).toBe(400);
		expect(await response.json()).toEqual({ error: 'Cost is required' });
	});

	it('answers 404 without a body when Prisma finds no record', async () => {
		const response = await handleRequest(failWith(prismaError('P2025')));

		expect(response.status).toBe(404);
		expect(await response.text()).toBe('');
	});

	it.each([
		['another Prisma error', prismaError('P2002')],
		['any other error', new Error('No connection')],
	])('answers 500 in the language of the cookie for %s', async (_, error) => {
		localeCookie.value = 'fi';

		const response = await handleRequest(failWith(error));

		expect(response.status).toBe(500);
		expect(await response.json()).toEqual({ error: 'Jokin meni vikaan' });
	});

	it('answers 500 when the session cannot be read', async () => {
		vi.mocked(getAuthSession).mockRejectedValue(new Error('No connection'));

		const response = await handleRequest(vi.fn());

		expect(response.status).toBe(500);
		expect(await response.json()).toEqual({ error: 'Something went wrong' });
	});
});

describe('readJsonBody', () => {
	const read = (body: string) =>
		handleRequest(async () =>
			Response.json(
				await readJsonBody(new Request('http://localhost', { method: 'POST', body }))
			)
		);

	// {"a":"…"} takes 8 bytes around the letters.
	const bodyOf = (letters: string) => JSON.stringify({ a: letters });

	it('returns the object', async () => {
		const response = await read('{"name":"Plan"}');

		expect(await response.json()).toEqual({ name: 'Plan' });
	});

	it.each(['', '{', '5', 'null', '[]', '"text"'])('answers 400 for the body %j', async (body) => {
		const response = await read(body);

		expect(response.status).toBe(400);
		expect(await response.json()).toEqual({ error: 'Invalid request body' });
	});

	it.each([
		['64 KB', bodyOf('x'.repeat(MAX_BODY_BYTES - 8)), 200],
		['one byte more', bodyOf('x'.repeat(MAX_BODY_BYTES - 7)), 413],
		['64 KB of two-byte letters', bodyOf('ä'.repeat((MAX_BODY_BYTES - 8) / 2)), 200],
		['one two-byte letter more', bodyOf('ä'.repeat((MAX_BODY_BYTES - 8) / 2 + 1)), 413],
	])('counts bytes: %s', async (_, body, status) => {
		const response = await read(body);

		expect(response.status).toBe(status);
		if (status === 413)
			expect(await response.json()).toEqual({ error: 'Invalid request body' });
	});
});

describe('isRecordId', () => {
	it.each(['0123456789abcdef01234567', '0123456789ABCDEF01234567'])('accepts %s', (id) => {
		expect(isRecordId(id)).toBe(true);
	});

	it.each([
		undefined,
		null,
		'',
		'user1',
		'a'.repeat(23),
		'a'.repeat(25),
		'g'.repeat(24),
		`${'a'.repeat(24)}\n`,
		123456789012,
		{ $ne: null },
	])('rejects %j', (id) => {
		expect(isRecordId(id)).toBe(false);
	});
});

describe('errorResponse and notFoundResponse', () => {
	it('answers with the message, or with nothing', async () => {
		const error = errorResponse('Not enough', 400);
		const notFound = notFoundResponse();

		expect([error.status, await error.json()]).toEqual([400, { error: 'Not enough' }]);
		expect([notFound.status, await notFound.text()]).toEqual([404, '']);
	});
});
