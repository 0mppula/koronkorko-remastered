import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';

const hooksRules = ['react-hooks/rules-of-hooks', 'react-hooks/exhaustive-deps'];

// The React Compiler rules, which eslint-config-next 16 also turns on, stay off.
const withoutCompilerRules = (config) => {
	if (!config.rules) return config;

	const rules = Object.entries(config.rules).filter(
		([name]) => !name.startsWith('react-hooks/') || hooksRules.includes(name)
	);

	return { ...config, rules: Object.fromEntries(rules) };
};

// The index files load every area, so code that runs in the browser imports only its own. Links and
// redirects need the language of the page, which the Next.js ones don't add.
const restrictedImports = {
	files: ['app/**/*.tsx', 'components/**', 'hooks/**', 'schemas/*.ts'],
	ignores: ['**/*.test.ts'],
	rules: {
		'no-restricted-imports': [
			'error',
			{
				name: 'next/link',
				message: "Use Link from '@/i18n/navigation', or <a> for another website.",
			},
			{
				name: 'next/navigation',
				importNames: ['permanentRedirect', 'redirect', 'usePathname', 'useRouter'],
				message: "Import it from '@/i18n/navigation'.",
			},
			...['@/schemas', '@/lib/calculatorFns'].flatMap((name) =>
				[name, `${name}/index`].map((path) => ({
					name: path,
					message: `Import from one file, such as '${name}/finance'.`,
				}))
			),
		],
	},
};

// eslint-config-next already ignores .next and next-env.d.ts. Worktrees live in .claude.
const eslintConfig = [
	...nextCoreWebVitals.map(withoutCompilerRules),
	restrictedImports,
	{ ignores: ['.claude/**'] },
];

export default eslintConfig;
