import { consentKinds } from '@/constants/consent';
import { calculationEntries } from '@/lib/calculations/registry';
import db from '@/lib/db';
import type { AccountSummary } from '@/types/account';
import type { Plan } from '@prisma/client';

// Subscription.endDate is wrong after a renewal, so it says nothing about this.
const hasSubscription = (user: { plan: Plan | null; customerId: string | null }) =>
	user.plan === 'premium' || !!user.customerId;

export const getAccount = async (userId: string): Promise<AccountSummary> => {
	const [user, activeConsents, counts] = await Promise.all([
		db.user.findUniqueOrThrow({
			where: { id: userId },
			select: { name: true, email: true, plan: true, customerId: true },
		}),
		// Consents to older texts too: they no longer allow saving, but can be withdrawn.
		db.consent.findMany({
			where: { userId, withdrawnAt: null },
			orderBy: { grantedAt: 'desc' },
		}),
		Promise.all(
			calculationEntries.map(async ({ store, consent }) => ({
				consent,
				count: await store.count(userId),
			}))
		),
	]);

	const sum = (entries: typeof counts) => entries.reduce((total, { count }) => total + count, 0);

	return {
		name: user.name,
		email: user.email,
		plan: user.plan ?? 'free',
		canDelete: !hasSubscription(user),
		savedCount: sum(counts),
		consents: consentKinds.flatMap((kind) => {
			const consent = activeConsents.find((record) => record.kind === kind);

			if (!consent) return [];

			return {
				kind,
				grantedAt: consent.grantedAt.toISOString(),
				savedCount: sum(counts.filter((entry) => entry.consent === kind)),
			};
		}),
	};
};

const getSavedCalculations = async (userId: string) => {
	const saved = await Promise.all(
		calculationEntries.map(
			async ({ id, store }) => [id, await store.findAllAsStored(userId)] as const
		)
	);

	return Object.fromEntries(
		saved.filter(([, records]) => !Array.isArray(records) || records.length > 0)
	);
};

// Everything that is stored about the user, except the keys that sign them in. A new model with a
// userId has to be added here; a test checks it.
export const getAccountData = async (userId: string) => {
	const [user, signIn, subscription, consents, calculations] = await Promise.all([
		db.user.findUniqueOrThrow({ where: { id: userId } }),
		db.account.findMany({
			where: { userId },
			select: { provider: true, providerAccountId: true },
		}),
		db.subscription.findUnique({ where: { userId } }),
		db.consent.findMany({ where: { userId } }),
		getSavedCalculations(userId),
	]);

	return { user, signIn, subscription, consents, calculations };
};

// Returns false, and deletes nothing, while a subscription runs: the person would go on paying
// without an account.
export const deleteAccount = async (userId: string): Promise<boolean> => {
	const user = await db.user.findUniqueOrThrow({
		where: { id: userId },
		select: { plan: true, customerId: true },
	});

	if (hasSubscription(user)) return false;

	// Everything else goes with the user (onDelete: Cascade), only the subscription doesn't.
	await db.$transaction([
		db.subscription.deleteMany({ where: { userId } }),
		db.user.delete({ where: { id: userId } }),
	]);

	return true;
};
