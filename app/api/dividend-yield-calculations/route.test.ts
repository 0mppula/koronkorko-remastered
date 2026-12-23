import { describe, expect, it, vi } from 'vitest';

import { FREE_PLAN_CALCULATION_LIMIT } from '@/constants/data';
import { POST } from './route';

const { stored, pendingCounts, localeCookie } = vi.hoisted(() => ({
	stored: [] as { userId: string }[],
	pendingCounts: [] as (() => void)[],
	localeCookie: { value: undefined as string | undefined },
}));

vi.mock('next/headers', () => ({
	cookies: () => ({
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

const createRequest = () =>
	new Request('http://localhost/api/dividend-yield-calculations', {
		method: 'POST',
		body: JSON.stringify({
			name: 'Plan',
			formData: { dividendAmount: 1, distributionFrequency: 4, sharePrice: 50 },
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
