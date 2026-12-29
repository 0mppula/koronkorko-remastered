interface FormulaProps {
	children: string;
}

// A formula reads from left to right in every language. It stands where the page's text starts.
const Formula = ({ children }: FormulaProps) => <bdi dir="ltr">{children}</bdi>;

export default Formula;
