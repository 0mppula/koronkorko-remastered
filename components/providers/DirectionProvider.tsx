'use client';

import { type Direction, localeDirections } from '@/constants/data';
import { DirectionProvider as RadixDirectionProvider } from '@radix-ui/react-direction';
import { useLocale } from 'next-intl';
import { PropsWithChildren, useEffect, useState } from 'react';

// Radix doesn't read `<html dir>`. Arrow keys in tabs and radio groups and the side of menus depend
// on this provider.
const DirectionProvider = ({ children }: PropsWithChildren) => {
	const locale = useLocale();
	const [previewDirection, setPreviewDirection] = useState<Direction | null>(null);

	// To look at the mirrored layout in any language, open a page with `?dir=rtl`. Only with
	// `npm run dev`: the production build leaves this code out.
	useEffect(() => {
		if (process.env.NODE_ENV !== 'development') return;

		const direction = new URLSearchParams(window.location.search).get('dir');

		if (direction !== 'ltr' && direction !== 'rtl') return;

		document.documentElement.dir = direction;
		setPreviewDirection(direction);
	}, []);

	return (
		<RadixDirectionProvider dir={previewDirection ?? localeDirections[locale]}>
			{children}
		</RadixDirectionProvider>
	);
};

export default DirectionProvider;
