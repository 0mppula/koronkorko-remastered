import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { fitsWithinLimit } from './fitsWithinLimit';

const LIMIT = 3;

// What each look finds, oldest first.
const findInTurn = (...looks: string[][]) => {
	const find = vi.fn<(take: number) => Promise<string[]>>();

	looks.forEach((ids) => find.mockResolvedValueOnce(ids));

	return find;
};

describe('fitsWithinLimit', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('keeps the record when there are at most as many as the limit', async () => {
		const find = findInTurn(['a', 'b', 'new']);

		expect(await fitsWithinLimit('new', LIMIT, find)).toBe(true);
		expect(find.mock.calls).toEqual([[LIMIT + 1]]);
	});

	it('refuses a record behind the limit without waiting', async () => {
		const find = findInTurn(['a', 'b', 'c', 'new']);

		expect(await fitsWithinLimit('new', LIMIT, find)).toBe(false);
		expect(find).toHaveBeenCalledTimes(1);
	});

	it('refuses a record that is so far behind that it is not found', async () => {
		const find = findInTurn(['a', 'b', 'c', 'd']);

		expect(await fitsWithinLimit('new', LIMIT, find)).toBe(false);
	});

	it('looks again after 50 ms while a newer record is being removed', async () => {
		const find = findInTurn(['a', 'b', 'new', 'newer'], ['a', 'b', 'new']);
		const fits = fitsWithinLimit('new', LIMIT, find);

		await vi.advanceTimersByTimeAsync(49);
		expect(find).toHaveBeenCalledTimes(1);

		await vi.advanceTimersByTimeAsync(1);
		expect(await fits).toBe(true);
		expect(find).toHaveBeenCalledTimes(2);
	});

	it.each([
		['keeps the record when the newer one is gone at the fourth look', ['a', 'b', 'new'], true],
		['refuses it when the newer one is still there', ['a', 'b', 'new', 'newer'], false],
	])('%s', async (_, fourthLook, expected) => {
		const crowded = ['a', 'b', 'new', 'newer'];
		const find = findInTurn(crowded, crowded, crowded, fourthLook);
		const fits = fitsWithinLimit('new', LIMIT, find);

		await vi.advanceTimersByTimeAsync(150);

		expect(await fits).toBe(expected);
		expect(find).toHaveBeenCalledTimes(4);
	});
});
