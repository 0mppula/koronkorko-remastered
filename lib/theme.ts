import { type Theme, themes } from '@/constants/data';

export const isTheme = (value: unknown): value is Theme => themes.some((theme) => theme === value);

// Takes the user's choice (`theme` from useTheme), never `resolvedTheme`, which turns system into
// light or dark.
export const parseTheme = (value?: string | null): Theme => (isTheme(value) ? value : 'system');
