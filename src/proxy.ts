import { NextResponse, type NextRequest } from 'next/server';
import { SESSION, cookieOptions, refreshTokens } from '@/server/nimbus';

/**
 * Guards the account area (upgrade included) before anything renders.
 * - Offline demo: passes, since that account lives in the browser.
 * - No session: off to sign-in, with where they were going.
 * - Access token expired but refresh token present: refreshes here, sets the new cookies on the
 *   response and on the request, so the server components below render with the fresh token.
 * - Refresh refused: clears the session and explains why on the sign-in page.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl;
  const next = `${pathname}${search}`;

  if (searchParams.has('mock') || request.cookies.get(SESSION.mock)) {
    const res = NextResponse.next();
    if (searchParams.has('mock')) res.cookies.set(SESSION.mock, 'forced', { path: '/', sameSite: 'lax' });
    return res;
  }

  const access = request.cookies.get(SESSION.access)?.value;
  const refresh = request.cookies.get(SESSION.refresh)?.value;
  const toSignIn = (notice: string) => {
    const url = request.nextUrl.clone();
    url.pathname = '/signin';
    url.search = `?notice=${notice}&next=${encodeURIComponent(next)}`;
    const res = NextResponse.redirect(url);
    res.cookies.delete(SESSION.access);
    res.cookies.delete(SESSION.refresh);
    return res;
  };

  if (!access && !refresh) return toSignIn('required');
  if (access || !refresh) return NextResponse.next();

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip');
  const r = await refreshTokens(refresh, ip);
  if (!r.tokens) {
    // The API being briefly away isn't the visitor's fault: let the page try.
    if (r.transient) return NextResponse.next();
    return toSignIn(r.reason === 'DEMO_SESSION_EXPIRED' ? 'expired' : 'ended');
  }
  request.cookies.set(SESSION.access, r.tokens.accessToken);
  request.cookies.set(SESSION.refresh, r.tokens.refreshToken);
  const res = NextResponse.next({ request });
  res.cookies.set(SESSION.access, r.tokens.accessToken, cookieOptions(14 * 60));
  res.cookies.set(SESSION.refresh, r.tokens.refreshToken, cookieOptions(30 * 24 * 60 * 60));
  return res;
}

export const config = { matcher: ['/account', '/account/:path*'] };
