import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	resolve: {
		alias: {
			'@/': fileURLToPath(new URL('./', import.meta.url)),
		},
	},
	test: {
		environment: 'node',
		include: ['**/*.test.ts'],
		exclude: ['node_modules/**', '.next/**', '.claude/**'],
		// Its routing files import `next/server`, which Node.js can't find by itself.
		server: { deps: { inline: ['next-intl'] } },
	},
});
