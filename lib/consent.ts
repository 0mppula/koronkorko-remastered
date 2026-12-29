import { CONSENT_REQUIRED_CODE, CONSENT_TEXT_VERSION, type ConsentKind } from '@/constants/consent';
import { type Locale } from '@/constants/data';
import { calculationEntries } from '@/lib/calculations/registry';
import db from '@/lib/db';
import type { ValidationTranslator } from '@/schemas';
import { NextResponse } from 'next/server';

const findCurrentConsent = (userId: string, kind: ConsentKind) =>
	db.consent.findFirst({
		where: {
			userId,
			kind,
			textVersion: { gte: CONSENT_TEXT_VERSION },
			withdrawnAt: null,
		},
	});

export const hasConsent = async (userId: string, kind: ConsentKind): Promise<boolean> =>
	(await findCurrentConsent(userId, kind)) !== null;

export const consentRequiredResponse = (kind: ConsentKind, t: ValidationTranslator): Response =>
	NextResponse.json(
		{ error: t('consentRequired'), code: CONSENT_REQUIRED_CODE, kind },
		{ status: 403 }
	);

export const giveConsent = async (userId: string, kind: ConsentKind, locale: Locale) =>
	(await findCurrentConsent(userId, kind)) ??
	db.consent.create({
		data: {
			userId,
			kind,
			textVersion: CONSENT_TEXT_VERSION,
			locale,
			// Written out: hasConsent doesn't find records without the field.
			withdrawnAt: null,
		},
	});

// The calculators whose saved values need this consent.
export const getCoveredEntries = (kind: ConsentKind) =>
	calculationEntries.filter(({ consent }) => consent === kind);

// Also withdraws consents to older texts, and deletes what was saved before the question existed.
export const withdrawConsent = (userId: string, kind: ConsentKind) =>
	db.$transaction([
		db.consent.updateMany({
			where: { userId, kind, withdrawnAt: null },
			data: { withdrawnAt: new Date() },
		}),
		...getCoveredEntries(kind).map(({ store }) => store.removeAll(userId)),
	]);
