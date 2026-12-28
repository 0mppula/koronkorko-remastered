import { afterEach, describe, expect, it, vi } from 'vitest';

import { getAuthSession } from '@/app/actions/auth';
import { FREE_PLAN_CALCULATION_LIMIT } from '@/constants/data';
import { POST } from './route';

const { stored, pendingCounts, localeCookie } = vi.hoisted(() => ({
	stored: [] as { userId: string }[],
	pendingCounts: [] as (() => void)[],
	localeCookie: { value: undefined as string | undefined },
}));

vi.mock('next/headers', () => ({
	cookies: async () => ({
		get: (name: string) =>
			localeCookie.value === undefined ? undefined : { name, value: localeCookie.value },
	}),
}));

vi.mock('@/app/actions/auth', () => ({
	getAuthSession: vi.fn(async () => ({ user: { id: 'user1', plan: 'free' } })),
}));

vi.mock('@/lib/db', () => ({
	default: {
		dividendYieldCalculation: {
			// Resolves only once both requests have counted, like two concurrent requests.
			count: vi.fn(async () => {
				const count = stored.length;
				await new Promise<void>((resolve) => {
					pendingCounts.push(resolve);
					if (pendingCounts.length === 2) {
						pendingCounts.splice(0).forEach((release) => release());
					}
				});
				return count;
			}),
			create: vi.fn(async ({ data }: { data: { userId: string } }) => {
				stored.push(data);
				return data;
			}),
		},
	},
}));

const createRequest = (sharePrice = 50) =>
	new Request('http://localhost/api/dividend-yield-calculations', {
		method: 'POST',
		body: JSON.stringify({
			name: 'Plan',
			formData: { dividendAmount: 1, distributionFrequency: 4, sharePrice },
		}),
	});

describe('POST /api/dividend-yield-calculations', () => {
	it.fails('BUG: concurrent POSTs bypass the free-plan limit', async () => {
		stored.length = 0;
		for (let i = 0; i < FREE_PLAN_CALCULATION_LIMIT - 1; i++) {
			stored.push({ userId: 'user1' });
		}

		const responses = await Promise.all([POST(createRequest()), POST(createRequest())]);

		expect(stored).toHaveLength(FREE_PLAN_CALCULATION_LIMIT);
		expect(responses.map((response) => response.status).sort()).toEqual([200, 400]);
	});
});

describe('POST /api/dividend-yield-calculations error messages', () => {
	afterEach(() => {
		localeCookie.value = undefined;
	});

	// A premium user skips the free-plan count, which waits for a second request.
	const signInAsPremium = () =>
		vi.mocked(getAuthSession).mockResolvedValueOnce({
			user: { id: 'user1', plan: 'premium' },
		} as Awaited<ReturnType<typeof getAuthSession>>);

	it('returns the first issue in the language of the cookie', async () => {
		localeCookie.value = 'fi';
		signInAsPremium();

		const response = await POST(createRequest(0));

		expect(response.status).toBe(400);
		expect(await response.json()).toEqual({
			error: 'Osakekurssi: arvon on oltava suurempi kuin 0',
		});
	});

	it('returns English for an invalid cookie', async () => {
		localeCookie.value = 'de';
		signInAsPremium();

		const response = await POST(createRequest(0));

		expect(response.status).toBe(400);
		expect(await response.json()).toEqual({ error: 'Share price must be greater than 0' });
	});

	it('translates the fixed errors', async () => {
		localeCookie.value = 'fi';
		vi.mocked(getAuthSession).mockResolvedValueOnce(null);

		const response = await POST(createRequest());

		expect(response.status).toBe(401);
		expect(await response.json()).toEqual({ error: 'Ei käyttöoikeutta' });
	});
});
