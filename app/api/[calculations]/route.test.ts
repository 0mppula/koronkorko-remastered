import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getAuthSession } from '@/app/actions/auth';
import db from '@/lib/db';
import { GET, POST } from './route';

const { localeCookie, localeHeader } = vi.hoisted(() => ({
	localeCookie: { value: undefined as string | undefined },
	localeHeader: { value: undefined as string | undefined },
}));

vi.mock('next/headers', () => ({
	cookies: async () => ({
		get: (name: string) =>
			localeCookie.value === undefined ? undefined : { name, value: localeCookie.value },
	}),
	headers: async () =>
		new Headers(localeHeader.value === undefined ? {} : { 'X-Locale': localeHeader.value }),
}));

vi.mock('@/app/actions/auth', () => ({ getAuthSession: vi.fn() }));

vi.mock('@/lib/db', () => ({
	default: { dividendYieldCalculation: { create: vi.fn(), findMany: vi.fn() } },
}));

type Session = Awaited<ReturnType<typeof getAuthSession>>;
type Calculation = Awaited<ReturnType<typeof db.dividendYieldCalculation.create>>;

const USER_ID = 'a'.repeat(24);
const calculation = { id: 'c'.repeat(24), name: 'Plan' } as Calculation;

const createProps = (calculations: string) => ({ params: Promise.resolve({ calculations }) });

const post = (sharePrice = 50, collection = 'dividend-yield-calculations') =>
	POST(
		new Request(`http://localhost/api/${collection}`, {
			method: 'POST',
			body: JSON.stringify({
				name: 'Plan',
				formData: { dividendAmount: 1, distributionFrequency: 4, sharePrice },
			}),
		}),
		createProps(collection)
	);

const get = (collection = 'dividend-yield-calculations') =>
	GET(new Request(`http://localhost/api/${collection}`), createProps(collection));

beforeEach(() => {
	vi.resetAllMocks();
	localeCookie.value = undefined;
	localeHeader.value = undefined;
	vi.mocked(getAuthSession).mockResolvedValue({
		user: { id: USER_ID, plan: 'premium' },
	} as Session);
});

describe('/api/[calculations]', () => {
	it('POST saves in the collection of the address', async () => {
		vi.mocked(db.dividendYieldCalculation.create).mockResolvedValue(calculation);

		const response = await post();

		expect(response.status).toBe(200);
		expect(await response.json()).toEqual(calculation);
		expect(db.dividendYieldCalculation.create).toHaveBeenCalledWith({
			data: {
				userId: USER_ID,
				name: 'Plan',
				formData: { dividendAmount: 1, distributionFrequency: 4, sharePrice: 50 },
			},
		});
	});

	it('GET lists the collection of the address', async () => {
		vi.mocked(db.dividendYieldCalculation.findMany).mockResolvedValue([calculation]);

		const response = await get();

		expect(response.status).toBe(200);
		expect(await response.json()).toEqual([calculation]);
	});

	it('answers 404 for an unknown name', async () => {
		const responses = await Promise.all([get('foo'), post(50, 'foo')]);

		expect(responses.map(({ status }) => status)).toEqual([404, 404]);
	});
});

describe('POST /api/[calculations] error messages', () => {
	it('returns the first issue in the language of the cookie', async () => {
		localeCookie.value = 'fi';

		const response = await post(0);

		expect(response.status).toBe(400);
		expect(await response.json()).toEqual({
			error: 'Osakekurssi: arvon on oltava suurempi kuin 0',
		});
	});

	it.each([
		['sv', 'Aktiekurs: värdet måste vara större än 0'],
		['es', 'Precio de la acción: el valor tiene que ser mayor que 0'],
		['zh', '股价必须大于 0'],
		['en', 'Share price must be greater than 0'],
		// An unknown language doesn't count: the cookie decides.
		['xx', 'Osakekurssi: arvon on oltava suurempi kuin 0'],
	])('answers a page in %s in its language, whatever the cookie says', async (locale, error) => {
		localeHeader.value = locale;
		localeCookie.value = 'fi';

		expect(await (await post(0)).json()).toEqual({ error });
	});

	it('returns English for an invalid cookie', async () => {
		localeCookie.value = 'de';

		const response = await post(0);

		expect(response.status).toBe(400);
		expect(await response.json()).toEqual({ error: 'Share price must be greater than 0' });
	});

	it('translates the fixed errors', async () => {
		localeCookie.value = 'fi';
		vi.mocked(getAuthSession).mockResolvedValue(null);

		const response = await post();

		expect(response.status).toBe(401);
		expect(await response.json()).toEqual({ error: 'Ei käyttöoikeutta' });
	});
});
