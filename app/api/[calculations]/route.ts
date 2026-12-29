import { createCalculation, listCalculations } from '@/lib/calculations/handlers';

interface RouteProps {
	params: Promise<{ calculations: string }>;
}

// Serves every calculator, e.g. /api/crosswind-calculations. Fixed routes such as /api/auth win
// over this one.
export const POST = async (req: Request, props: RouteProps) => {
	const { calculations } = await props.params;

	return createCalculation(calculations, req);
};

export const GET = async (_: Request, props: RouteProps) => {
	const { calculations } = await props.params;

	return listCalculations(calculations);
};
