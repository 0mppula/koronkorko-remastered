import db from '@/lib/db';
import { PrismaAdapter } from '@auth/prisma-adapter';
import { AuthOptions, getServerSession } from 'next-auth';
import { Adapter } from 'next-auth/adapters';
import GitHubProvider from 'next-auth/providers/github';
import GoogleProvider from 'next-auth/providers/google';

export const authOptions: AuthOptions = {
	adapter: PrismaAdapter(db) as Adapter,
	providers: [
		GitHubProvider({
			clientId: process.env.GITHUB_ID as string,
			clientSecret: process.env.GITHUB_SECRET as string,
		}),
		GoogleProvider({
			clientId: process.env.GOOGLE_CLIENT_ID as string,
			clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
		}),
	],
	session: {
		strategy: 'jwt',
		maxAge: 30 * 24 * 60 * 60, // 30 days
	},
	callbacks: {
		async jwt({ token }) {
			// By id: an email address can be missing, and then it would match another user.
			const db_user = await db.user.findUnique({
				where: { id: token.sub ?? token.id },
			});

			// A deleted user. After an error next-auth clears the cookie and the session is
			// empty; a token without an id would keep them signed in for up to 30 days.
			if (!db_user) throw new Error('The user no longer exists');

			token.id = db_user.id;
			token.plan = db_user.plan || 'free';

			return token;
		},
		async session({ token, session }) {
			if (token) {
				session.user.id = token.id;
				session.user.name = token.name;
				session.user.email = token.email;
				session.user.image = token.picture;
				session.user.plan = token.plan;
			}

			return session;
		},
	},
	debug: process.env.NODE_ENV === 'development',
	secret: process.env.NEXTAUTH_SECRET as string,
	pages: { signIn: '/' },
};

export const getAuthSession = () => {
	return getServerSession(authOptions);
};
