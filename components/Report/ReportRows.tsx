import { ReportRow } from '@/types/report';
import { Fragment } from 'react';
import ReportDivider from './ReportDivider';
import ReportGroup from './ReportGroup';

interface ReportRowsProps {
	rows: ReportRow[];
}

const ReportRows = ({ rows }: ReportRowsProps) => {
	return (
		<>
			{rows.map(({ id, label, value, startsGroup, fullWidth }, index) => (
				<Fragment key={id}>
					{startsGroup && index > 0 && <ReportDivider />}

					<ReportGroup header={label} value={value} fullWidth={fullWidth} />
				</Fragment>
			))}
		</>
	);
};

export default ReportRows;
