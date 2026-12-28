import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();

/** @type {import('next').NextConfig} */
const nextConfig = {
	// This and agentUpgrade keep `next dev` from writing its own sections into AGENTS.md.
	agentRules: false,
	experimental: {
		agentUpgrade: false,
		// A page visited in the last 30 seconds opens without a request, as in Next.js 14.
		staleTimes: { dynamic: 30 },
	},
};

export default withNextIntl(nextConfig);
