import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();

/** @type {import('next').NextConfig} */
const nextConfig = {
	// Both keep `next dev` from writing its own sections into AGENTS.md.
	agentRules: false,
	experimental: {
		agentUpgrade: false,
	},
};

export default withNextIntl(nextConfig);
