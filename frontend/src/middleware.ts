/**
 * @file middleware.ts
 * @description Next.js Edge Middleware securing `/admin/*` routes at the server boundary.
 * Redirects unauthenticated visitors without a `mera_session` cookie to `/admin/login`
 * before any admin route renders.
 */

import { NextRequest, NextResponse } from 'next/server';

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
    const sessionCookie = req.cookies.get('mera_session')?.value;
    if (!sessionCookie) {
      const loginUrl = new URL('/admin/login', req.url);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
