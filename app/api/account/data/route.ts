import { getAccountData } from '@/lib/account';
import { handleRequest } from '@/lib/api/handleRequest';

export const GET = () =>
	handleRequest(async ({ user }) => {
		const data = await getAccountData(user.id);
		const date = new Date().toISOString().slice(0, 10);

		return new Response(JSON.stringify(data, null, 2), {
			headers: {
				'Content-Type': 'application/json',
				'Content-Disposition': `attachment; filename="koronkorko-data-${date}.json"`,
				'Cache-Control': 'no-store',
			},
		});
	});
