import type { ConsentKind as StoredConsentKind } from '@prisma/client';

// The kinds of consent a user can give. Each one needs its texts in account.consent.<kind>.
export const consentKinds = ['body'] as const satisfies readonly StoredConsentKind[];

export type ConsentKind = (typeof consentKinds)[number];

// Goes up when the meaning of a consent text changes. A consent to an older version no longer
// allows saving, so the question is asked again.
export const CONSENT_TEXT_VERSION = 1;

// The code of the 403 that the browser answers with the consent window.
export const CONSENT_REQUIRED_CODE = 'consentRequired';
