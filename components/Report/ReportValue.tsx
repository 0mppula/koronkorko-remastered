import { getTextDirection } from '@/lib/utils';

interface ReportValueProps {
	children: string;
}

// Keeps a value together. On a right-to-left page `−5.00 °C` would show its minus sign on the wrong
// side.
const ReportValue = ({ children }: ReportValueProps) => (
	<bdi dir={getTextDirection(children)}>{children}</bdi>
);

export default ReportValue;
