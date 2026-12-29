import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getAuthSession } from '@/app/actions/auth';
import db from '@/lib/db';
import { GET } from './route';

vi.mock('next/headers', () => ({
	cookies: async () => ({ get: () => undefined }),
	headers: async () => new Headers(),
}));

vi.mock('@/app/actions/auth', () => ({ getAuthSession: vi.fn() }));

vi.mock('@/lib/db', () => ({ default: { user: { findUnique: vi.fn() } } }));

type Session = Awaited<ReturnType<typeof getAuthSession>>;
type User = Awaited<ReturnType<typeof db.user.findUnique>>;

const mockSession = (session: { user: { id?: string } } | null) =>
	vi.mocked(getAuthSession).mockResolvedValue(session as Session);

beforeEach(() => {
	vi.mocked(db.user.findUnique).mockReset();
});

describe('GET /api/auth', () => {
	it.each([
		['signed out', null],
		['the session belongs to nobody', { user: {} }],
	])('answers 401 without a query when %s', async (_, session) => {
		mockSession(session);

		const response = await GET();

		expect(response.status).toBe(401);
		expect(await response.json()).toEqual({ error: 'Not Authorized' });
		expect(db.user.findUnique).not.toHaveBeenCalled();
	});

	it('returns the signed-in user', async () => {
		mockSession({ user: { id: 'user1' } });
		vi.mocked(db.user.findUnique).mockResolvedValue({ id: 'user1' } as User);

		const response = await GET();

		expect(response.status).toBe(200);
		expect(await response.json()).toEqual({ data: { id: 'user1' } });
		expect(db.user.findUnique).toHaveBeenCalledWith({ where: { id: 'user1' } });
	});
});
