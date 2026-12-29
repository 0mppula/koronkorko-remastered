import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getAuthSession } from '@/app/actions/auth';
import db from '@/lib/db';
import { DELETE, PUT } from './route';

vi.mock('next/headers', () => ({
	cookies: async () => ({ get: () => undefined }),
	headers: async () => new Headers(),
}));

vi.mock('@/app/actions/auth', () => ({ getAuthSession: vi.fn() }));

vi.mock('@/lib/db', () => ({
	default: { headingCalculation: { update: vi.fn(), delete: vi.fn() } },
}));

type Session = Awaited<ReturnType<typeof getAuthSession>>;
type Calculation = Awaited<ReturnType<typeof db.headingCalculation.update>>;

const USER_ID = 'a'.repeat(24);
const ID = 'c'.repeat(24);
const calculation = { id: ID, name: 'New name' } as Calculation;

const send = (method: 'PUT' | 'DELETE', collection = 'heading-calculations', id = ID) => {
	const request = new Request(`http://localhost/api/${collection}/${id}`, {
		method,
		body: method === 'PUT' ? JSON.stringify({ name: 'New name' }) : undefined,
	});
	const props = { params: Promise.resolve({ calculations: collection, id }) };

	return method === 'PUT' ? PUT(request, props) : DELETE(request, props);
};

beforeEach(() => {
	vi.resetAllMocks();
	vi.mocked(getAuthSession).mockResolvedValue({ user: { id: USER_ID, plan: 'free' } } as Session);
});

describe('/api/[calculations]/[id]', () => {
	it('PUT changes the record of the address', async () => {
		vi.mocked(db.headingCalculation.update).mockResolvedValue(calculation);

		const response = await send('PUT');

		expect(response.status).toBe(200);
		expect(await response.json()).toEqual(calculation);
		expect(db.headingCalculation.update).toHaveBeenCalledWith({
			where: { id: ID, userId: USER_ID },
			data: { name: 'New name' },
		});
	});

	it('DELETE removes the record of the address', async () => {
		vi.mocked(db.headingCalculation.delete).mockResolvedValue(calculation);

		const response = await send('DELETE');

		expect(response.status).toBe(200);
		expect(await response.json()).toEqual(calculation);
		expect(db.headingCalculation.delete).toHaveBeenCalledWith({
			where: { id: ID, userId: USER_ID },
		});
	});

	it.each([
		['name', 'foo', ID],
		['id', 'heading-calculations', '1'],
	])('answers 404 for an unknown %s', async (_, collection, id) => {
		const responses = await Promise.all([
			send('PUT', collection, id),
			send('DELETE', collection, id),
		]);

		expect(responses.map(({ status }) => status)).toEqual([404, 404]);
	});
});
