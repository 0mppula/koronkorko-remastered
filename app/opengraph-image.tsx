import { appName } from '@/constants/data';
import { pagePicture } from '@/lib/pageMetadata';
import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export const alt = pagePicture.alt;
export const size = { width: pagePicture.width, height: pagePicture.height };
export const contentType = 'image/png';

// The picture of a shared link. Only the logo and the name, so there is nothing to translate.
export default async function Image() {
	const logo = await readFile(
		join(process.cwd(), 'public/assets/images/logo_dark.png'),
		'base64'
	);

	return new ImageResponse(
		<div
			style={{
				width: '100%',
				height: '100%',
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
				gap: 48,
				background: '#1B181F',
				color: '#F8FAFC',
				fontSize: 120,
			}}
		>
			<img src={`data:image/png;base64,${logo}`} alt="" width={240} height={240} />
			{appName}
		</div>,
		size
	);
}
