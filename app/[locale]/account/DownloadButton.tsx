import { Button } from '@/components/ui/button';
import { ACCOUNT_DATA_API_URL } from '@/constants/api';
import { Download } from 'lucide-react';
import { useTranslations } from 'next-intl';

// A plain link: the server names the file, and the browser reports a failed download.
const DownloadButton = () => {
	const t = useTranslations('account');

	return (
		<Button asChild variant="secondary">
			<a href={ACCOUNT_DATA_API_URL} download>
				<Download aria-hidden className="me-2 h-4 w-4" /> {t('download')}
			</a>
		</Button>
	);
};

export default DownloadButton;
