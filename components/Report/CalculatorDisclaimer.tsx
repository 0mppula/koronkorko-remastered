import { type CalculatorCategory } from '@/constants/calculators';
import { useTranslations } from 'next-intl';

interface CalculatorDisclaimerProps {
	category: CalculatorCategory;
}

const CalculatorDisclaimer = ({ category }: CalculatorDisclaimerProps) => {
	const t = useTranslations('common');

	return (
		<p className="basis-full text-sm text-muted-foreground">{t(`disclaimers.${category}`)}</p>
	);
};

export default CalculatorDisclaimer;
