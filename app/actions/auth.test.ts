import type { JWT } from 'next-auth/jwt';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import db from '@/lib/db';
import { authOptions } from './auth';

vi.mock('@/lib/db', () => ({ default: { user: { findUnique: vi.fn() } } }));

type User = Awaited<ReturnType<typeof db.user.findUnique>>;

const USER_ID = 'a'.repeat(24);

const mockUser = (user: { id: string; plan: string | null } | null) =>
	vi.mocked(db.user.findUnique).mockResolvedValue(user as User);

// next-auth passes only the token when it reads an existing session.
const readToken = (token: Partial<JWT>) =>
	authOptions.callbacks!.jwt!({ token } as Parameters<
		NonNullable<NonNullable<typeof authOptions.callbacks>['jwt']>
	>[0]);

beforeEach(() => {
	vi.mocked(db.user.findUnique).mockReset();
});

describe('the jwt callback', () => {
	it.each([
		{ stored: 'premium', plan: 'premium' },
		{ stored: 'free', plan: 'free' },
		{ stored: null, plan: 'free' },
	])('gives a known user their id and the plan $plan', async ({ stored, plan }) => {
		mockUser({ id: USER_ID, plan: stored });

		expect(await readToken({ sub: USER_ID, name: 'Test' })).toEqual({
			sub: USER_ID,
			name: 'Test',
			id: USER_ID,
			plan,
		});
	});

	it.each([
		{ sub: USER_ID, email: 'other@example.com' },
		{ sub: USER_ID, id: 'b'.repeat(24) },
		{ id: USER_ID },
	])('looks the user up by id and never by email: %j', async (token) => {
		mockUser({ id: USER_ID, plan: 'free' });

		await readToken(token);

		expect(vi.mocked(db.user.findUnique).mock.calls).toEqual([[{ where: { id: USER_ID } }]]);
	});

	it('throws for a user who no longer exists', async () => {
		mockUser(null);

		await expect(readToken({ sub: USER_ID, id: USER_ID, plan: 'premium' })).rejects.toThrow();
	});
});
