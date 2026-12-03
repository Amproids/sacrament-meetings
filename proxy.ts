import NextAuth from 'next-auth';
import { authConfig } from './auth.config';

// Next.js 16 renamed middleware.ts to proxy.ts. This checks the session cookie
// before /admin pages render and redirects to /login when signed out.
export default NextAuth(authConfig).auth;

export const config = {
  // Skip API routes, Next.js internals, and static files.
  matcher: ['/((?!api|_next/static|_next/image|.*\\.png$|.*\\.ico$).*)'],
};
