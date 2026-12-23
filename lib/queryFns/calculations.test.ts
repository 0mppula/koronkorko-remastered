import axios from 'axios';
import { getSession } from 'next-auth/react';
import { describe, expect, it, vi } from 'vitest';

import { FREE_PLAN_CALCULATION_LIMIT } from '@/constants/data';
import { renameCalculation, saveCalculation } from '@/lib/queryFns/calculations';

vi.mock('axios', () => ({ default: { get: vi.fn(), post: vi.fn(), put: vi.fn() } }));
vi.mock('next-auth/react', () => ({ getSession: vi.fn() }));

describe('saveCalculation', () => {
	it('throws the given limit message when a free user is at the limit', async () => {
		vi.mocked(getSession).mockResolvedValue({
			user: { plan: 'free' },
		} as Awaited<ReturnType<typeof getSession>>);
		vi.mocked(axios.get).mockResolvedValue({
			data: Array.from({ length: FREE_PLAN_CALCULATION_LIMIT }, (_, id) => ({ id })),
		});
		const post = vi.mocked(axios.post);

		await expect(
			saveCalculation({
				apiUrl: '/api/markup-calculations',
				name: 'Plan',
				formData: { cost: 1, salesPrice: 2 },
				limitMessage: 'Olet saavuttanut enimmäismäärän.',
			})
		).rejects.toThrow('Olet saavuttanut enimmäismäärän.');
		expect(post).not.toHaveBeenCalled();
	});
});

describe('renameCalculation', () => {
	it('sends only the name, even if the stored form data is invalid', async () => {
		const put = vi.mocked(axios.put).mockResolvedValue({ data: {} });

		await renameCalculation({
			apiUrl: '/api/dollar-cost-average-calculations',
			updatedCalculation: {
				id: 'abc123',
				name: 'Renamed plan',
				formData: { depositFrequency: 0 },
			},
		});

		expect(put).toHaveBeenCalledWith('/api/dollar-cost-average-calculations/abc123', {
			name: 'Renamed plan',
		});
	});
});
