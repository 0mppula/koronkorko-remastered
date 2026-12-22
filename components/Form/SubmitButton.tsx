import { useTranslations } from 'next-intl';
import { Button, ButtonProps } from '../ui/button';

interface SubmitButtonProps extends ButtonProps {}

const SubmitButton = ({ ...porps }: SubmitButtonProps) => {
	const t = useTranslations('common');

	return (
		<Button {...porps} type="submit" className="w-full">
			{t('calculate')}
		</Button>
	);
};

export default SubmitButton;
