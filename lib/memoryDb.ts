type Fields = Record<string, unknown>;

interface Query {
	where: Fields;
	data?: Fields;
	select?: Record<string, true>;
}

// Prisma in memory, for tests only and for any model name. As in Prisma, a query runs when it is
// awaited or part of a transaction, not when it is created.
export const createMemoryDb = () => {
	const state = {
		records: {} as Record<string, Fields[]>,
		// Models whose findMany fails, as it does when one record lacks a required field.
		unreadable: [] as string[],
		// The names of the queries that ran, e.g. 'consent.create', and those of each transaction.
		queries: [] as string[],
		transactions: [] as string[][],
		lastId: 0,
	};

	const matches = (where: Fields) => (record: Fields) =>
		Object.entries(where).every(([field, value]) => {
			const { gte, $oid } = Object(value) as { gte?: number; $oid?: string };

			if (gte !== undefined) return (record[field] as number) >= gte;

			return record[field] === ($oid ?? value);
		});

	const pick = (record: Fields, select?: Query['select']) =>
		select ? Object.fromEntries(Object.keys(select).map((key) => [key, record[key]])) : record;

	const createDelegate = (model: string) => {
		const find = (where: Fields) => (state.records[model] ?? []).filter(matches(where));
		const remove = (where: Fields) => {
			const removed = find(where);

			state.records[model] = (state.records[model] ?? []).filter((r) => !removed.includes(r));

			return removed;
		};
		const findOne = ({ where, select }: Query) => {
			const [record] = find(where);

			return record ? pick(record, select) : null;
		};

		const operations: Record<string, (query: Query) => unknown> = {
			count: ({ where }) => find(where).length,
			findFirst: findOne,
			findUnique: findOne,
			findUniqueOrThrow: (query) => {
				const record = findOne(query);

				if (!record) throw new Error('Record not found');

				return record;
			},
			findMany: ({ where, select }) => {
				if (state.unreadable.includes(model)) throw new Error('Missing a required value');

				return find(where).map((record) => pick(record, select));
			},
			findRaw: (query) => find((query as unknown as { filter: Fields }).filter),
			create: ({ data }) => {
				const id = (++state.lastId).toString(16).padStart(24, '0');
				const record = { id, grantedAt: new Date(0), ...data };

				(state.records[model] ??= []).push(record);

				return record;
			},
			updateMany: ({ where, data }) =>
				find(where).map((record) => Object.assign(record, data)).length,
			delete: ({ where }) => remove(where)[0],
			deleteMany: ({ where }) => remove(where).length,
		};

		return Object.fromEntries(
			Object.entries(operations).map(([operation, run]) => [
				operation,
				(query: Query) => {
					const name = `${model}.${operation}`;

					return {
						name,
						then: (...callbacks: Parameters<Promise<unknown>['then']>) =>
							new Promise((resolve) => {
								state.queries.push(name);
								resolve(run(query));
							}).then(...callbacks),
					};
				},
			])
		);
	};

	const db = new Proxy({} as Record<string, unknown>, {
		get: (_, name: string) =>
			name === '$transaction'
				? (queries: { name: string }[]) => {
						state.transactions.push(queries.map((query) => query.name));

						return Promise.all(queries);
					}
				: createDelegate(name),
	});

	return { state, db };
};
