import { plans } from '@/constants/data';

// The Stripe payment page with the email filled in, or null when the link isn't one of ours or
// there is no email (the Stripe webhook finds the user by email).
export const createPaymentUrl = (
	paymentLink: string | null | undefined,
	email: string | null | undefined,
	allowedLinks: readonly (string | undefined)[] = plans.map((plan) => plan.paymentLink)
): string | null => {
	if (!paymentLink || !email || !allowedLinks.includes(paymentLink)) {
		return null;
	}

	const separator = paymentLink.includes('?') ? '&' : '?';

	return `${paymentLink}${separator}${new URLSearchParams({ prefilled_email: email })}`;
};
