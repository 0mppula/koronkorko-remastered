import { deleteCalculation, updateCalculation } from '@/lib/calculations/handlers';

interface RouteProps {
	params: Promise<{ calculations: string; id: string }>;
}

export const PUT = async (req: Request, props: RouteProps) => {
	const { calculations, id } = await props.params;

	return updateCalculation(calculations, id, req);
};

export const DELETE = async (_: Request, props: RouteProps) => {
	const { calculations, id } = await props.params;

	return deleteCalculation(calculations, id);
};
