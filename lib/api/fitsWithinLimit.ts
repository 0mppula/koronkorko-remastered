const MAX_LOOKS = 4;
const PAUSE_MS = 50;

const pause = () => new Promise<void>((resolve) => setTimeout(resolve, PAUSE_MS));

// Requests that arrive together can all pass a count before saving, so each one looks again
// after saving. On false the caller deletes the record it just created, and no other.
// findOldestIds must order by createdAt and then id: without the id, two records of the same
// millisecond could both be refused.
export const fitsWithinLimit = async (
	id: string,
	limit: number,
	findOldestIds: (take: number) => Promise<string[]>
): Promise<boolean> => {
	for (let look = 1; look <= MAX_LOOKS; look++) {
		const oldestIds = await findOldestIds(limit + 1);

		if (oldestIds.length <= limit) return true;
		if (!oldestIds.slice(0, limit).includes(id)) return false;

		// This record fits, but a newer one is still being removed.
		if (look < MAX_LOOKS) await pause();
	}

	return false;
};
