import type { ConsentKind } from '@/constants/consent';
import type { Plan } from '@prisma/client';

export interface AccountConsent {
	kind: ConsentKind;
	grantedAt: string;
	// How many saved records are deleted when it is withdrawn.
	savedCount: number;
}

export interface AccountSummary {
	name: string | null;
	email: string | null;
	plan: Plan;
	canDelete: boolean;
	savedCount: number;
	consents: AccountConsent[];
}
