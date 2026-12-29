import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getAuthSession } from '@/app/actions/auth';
import db from '@/lib/db';
import { GET } from './route';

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

vi.mock('@/lib/db', () => ({ default: { subscription: { findUnique: vi.fn() } } }));

type Session = Awaited<ReturnType<typeof getAuthSession>>;
type Subscription = Awaited<ReturnType<typeof db.subscription.findUnique>>;

const mockSession = (session: { user: { id?: string; plan: string } } | null) =>
	vi.mocked(getAuthSession).mockResolvedValue(session as Session);

const mockSubscription = (subscription: { plan: string; period: string } | null) =>
	vi.mocked(db.subscription.findUnique).mockResolvedValue(subscription as Subscription);

describe('GET /api/auth/subscription', () => {
	beforeEach(() => {
		localeCookie.value = undefined;
		vi.mocked(db.subscription.findUnique).mockReset();
		mockSession({ user: { id: 'user1', plan: 'premium' } });
	});

	it.each([
		['signed out', null],
		['the session has no user id', { user: { plan: 'premium' } }],
	])('answers 401 without a query when %s', async (_, session) => {
		mockSession(session);

		const response = await GET();

		expect(response.status).toBe(401);
		expect(await response.json()).toEqual({ error: 'Not Authorized' });
		expect(db.subscription.findUnique).not.toHaveBeenCalled();
	});

	it("returns the signed-in user's subscription", async () => {
		mockSubscription({ plan: 'premium', period: 'monthly' });

		const response = await GET();

		expect(response.status).toBe(200);
		expect(await response.json()).toEqual({ data: { plan: 'premium', period: 'monthly' } });
		expect(db.subscription.findUnique).toHaveBeenCalledWith({
			where: { userId: 'user1' },
			select: { plan: true, period: true },
		});
	});

	it('returns null without a subscription', async () => {
		mockSubscription(null);

		const response = await GET();

		expect(response.status).toBe(200);
		expect(await response.json()).toEqual({ data: null });
	});

	it('answers 500 in the language of the cookie when the query fails', async () => {
		localeCookie.value = 'fi';
		vi.mocked(db.subscription.findUnique).mockRejectedValue(new Error('No connection'));

		const response = await GET();

		expect(response.status).toBe(500);
		expect(await response.json()).toEqual({ error: 'Jokin meni vikaan' });
	});
});
