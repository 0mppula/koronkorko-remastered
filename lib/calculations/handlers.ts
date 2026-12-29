import { FREE_PLAN_CALCULATION_LIMIT } from '@/constants/data';
import { fitsWithinLimit } from '@/lib/api/fitsWithinLimit';
import {
	errorResponse,
	handleRequest,
	isRecordId,
	notFoundResponse,
	readJsonBody,
	RequestContext,
} from '@/lib/api/handleRequest';
import { consentRequiredResponse, hasConsent } from '@/lib/consent';
import { createCalculationNameStringSchema } from '@/schemas';
import { NextResponse } from 'next/server';
import { CalculationRegistryEntry, getCalculationEntry } from './registry';

// collection is the name in the address, e.g. 'crosswind-calculations'.
const handleCalculationRequest = async (
	collection: string,
	run: (context: RequestContext & CalculationRegistryEntry) => Promise<Response>
): Promise<Response> => {
	const entry = getCalculationEntry(collection);

	return entry ? handleRequest((context) => run({ ...context, ...entry })) : notFoundResponse();
};

export const listCalculations = (collection: string) =>
	handleCalculationRequest(collection, async ({ user, store }) =>
		NextResponse.json(await store.findMany(user.id))
	);

export const createCalculation = (collection: string, req: Request) =>
	handleCalculationRequest(collection, async ({ user, t, store, parseFormData, consent }) => {
		const body = await readJsonBody(req);
		const formData = parseFormData(body.formData, t);
		const name = createCalculationNameStringSchema(t).parse(body.name);

		// Only this exact plan has no limit; a missing plan counts as free.
		const limit = user.plan === 'premium' ? null : FREE_PLAN_CALCULATION_LIMIT;

		if (limit !== null && (await store.count(user.id)) >= limit) {
			return errorResponse(t('calculationLimitReached'), 400);
		}

		if (consent && !(await hasConsent(user.id, consent))) {
			return consentRequiredResponse(consent, t);
		}

		const calculation = await store.create(user.id, { name, formData });
		const findOldestIds = (take: number) => store.findOldestIds(user.id, take);

		if (limit !== null && !(await fitsWithinLimit(calculation.id, limit, findOldestIds))) {
			await store.remove(user.id, calculation.id);

			return errorResponse(t('calculationLimitReached'), 400);
		}

		return NextResponse.json(calculation);
	});

export const updateCalculation = (collection: string, id: string, req: Request) =>
	handleCalculationRequest(collection, async ({ user, t, store, parseFormData, consent }) => {
		if (!isRecordId(id)) return notFoundResponse();

		const body = await readJsonBody(req);
		const formData = body.formData === undefined ? undefined : parseFormData(body.formData, t);
		const name = createCalculationNameStringSchema(t).optional().parse(body.name);

		// A new name alone needs no consent.
		if (formData !== undefined && consent && !(await hasConsent(user.id, consent))) {
			return consentRequiredResponse(consent, t);
		}

		return NextResponse.json(await store.update(user.id, id, { name, formData }));
	});

export const deleteCalculation = (collection: string, id: string) =>
	handleCalculationRequest(collection, async ({ user, store }) => {
		if (!isRecordId(id)) return notFoundResponse();

		return NextResponse.json(await store.remove(user.id, id));
	});
