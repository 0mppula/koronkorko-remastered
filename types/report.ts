// A report as data, so that it can be shown, compared, printed and exported.
export interface ReportRow {
	id: string; // stable and never shown; lines up rows when results are compared
	label: string;
	value: string; // exactly as shown
	number?: number; // the value behind it in the shown unit or currency, for spreadsheets
	startsGroup?: boolean; // a divider above this row
	fullWidth?: boolean; // the whole line on wide screens
}

export interface ReportTable {
	id: string;
	title: string;
	columns: { id: string; label: string }[];
	rows: { id: string; cells: { value: string; number?: number }[] }[];
}
