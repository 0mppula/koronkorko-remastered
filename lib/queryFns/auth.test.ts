import axios from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getSubscription, updateUserPreferences } from '@/lib/queryFns/auth';

vi.mock('axios', () => ({ default: { get: vi.fn(), put: vi.fn() } }));

const units = {
	speed: 'kmh',
	altitude: 'm',
	temperature: 'f',
	pressure: 'inhg',
	fuel: 'usgal',
	distance: 'km',
	verticalSpeed: 'ms',
	weight: 'lb',
	arm: 'in',
	runningDistance: 'mi',
	pace: 'minmi',
} as const;

describe('getSubscription', () => {
	beforeEach(() => {
		vi.mocked(axios.get).mockReset();
	});

	it("returns the signed-in user's subscription", async () => {
		const subscription = { plan: 'premium', period: 'monthly' };
		const get = vi.mocked(axios.get).mockResolvedValue({ data: { data: subscription } });

		const result = await getSubscription('authenticated');

		expect(get).toHaveBeenCalledWith('/api/auth/subscription', expect.anything());
		expect(result).toEqual(subscription);
	});

	it.each(['unauthenticated', 'loading'] as const)(
		'returns null without a request when %s',
		async (sessionStatus) => {
			expect(await getSubscription(sessionStatus)).toBeNull();
			expect(axios.get).not.toHaveBeenCalled();
		}
	);
});

describe('updateUserPreferences', () => {
	beforeEach(() => {
		vi.mocked(axios.put).mockReset();
	});

	it('sends theme, currency, locale and units', async () => {
		const put = vi.mocked(axios.put).mockResolvedValue({ data: { data: { id: 'u1' } } });

		const result = await updateUserPreferences({
			sessionStatus: 'authenticated',
			theme: 'dark',
			currency: 'eur',
			locale: 'fi',
			units,
		});

		expect(put).toHaveBeenCalledWith(
			'/api/auth/preferences',
			{ theme: 'dark', currency: 'eur', locale: 'fi', units },
			expect.anything()
		);
		expect(result).toEqual({ id: 'u1' });
	});

	it.each(['unauthenticated', 'loading'] as const)(
		'returns null without a request when %s',
		async (sessionStatus) => {
			const result = await updateUserPreferences({
				sessionStatus,
				theme: 'dark',
				currency: 'eur',
				locale: 'fi',
				units,
			});

			expect(result).toBeNull();
			expect(axios.put).not.toHaveBeenCalled();
		}
	);
});
