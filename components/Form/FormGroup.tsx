import { PropsWithChildren } from 'react';

interface IFormGroupProps extends PropsWithChildren {
	inline?: boolean;
}

const FormGroup = ({ children, inline = false }: IFormGroupProps) => {
	return (
		<div
			className={inline ? 'field-row gap-x-2 xs:gap-x-4' : 'flex flex-col gap-4 xs:field-row'}
		>
			{children}
		</div>
	);
};

export default FormGroup;
