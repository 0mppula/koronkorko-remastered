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

// eslint-config-next already ignores .next and next-env.d.ts. Worktrees live in .claude.
const eslintConfig = [...nextCoreWebVitals.map(withoutCompilerRules), { ignores: ['.claude/**'] }];

export default eslintConfig;
