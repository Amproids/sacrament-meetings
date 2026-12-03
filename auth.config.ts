import type { NextAuthConfig } from 'next-auth';

// Lightweight config that proxy.ts can use. No bcrypt or database calls here.
export const authConfig = {
  pages: {
    signIn: '/login',
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;

      // Only signed-in bishopric members can manage meetings.
      if (nextUrl.pathname.startsWith('/admin')) {
        return isLoggedIn; // false sends the visitor to /login
      }

      // Already signed in? Skip the login page.
      if (isLoggedIn && nextUrl.pathname === '/login') {
        return Response.redirect(new URL('/admin/meetings', nextUrl));
      }

      return true;
    },
  },
  providers: [], // added in auth.ts
} satisfies NextAuthConfig;
