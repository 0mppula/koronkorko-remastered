'use client';

import { Button } from '@/components/ui/button';
import useLoginModal from '@/hooks/useLoginModal';
import { useTranslations } from 'next-intl';

const SignedOut = () => {
	const { setIsOpen } = useLoginModal();
	const t = useTranslations('account');
	const tNav = useTranslations('nav');

	return (
		<div className="flex flex-col items-center gap-4 text-center">
			<p>{t('signInHint')}</p>

			<Button onClick={() => setIsOpen(true)}>{tNav('login')}</Button>
		</div>
	);
};

export default SignedOut;
