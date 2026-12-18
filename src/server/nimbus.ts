import 'server-only';
import { cookies, headers } from 'next/headers';
import type { TypedDocumentString } from '@/data/gql/graphql';

/**
 * The server half of Activate's data layer. The browser never holds a Nimbus token: the
 * access and refresh tokens live in httpOnly cookies that only this code reads, sets and
 * rotates. Route handlers, server actions and server components all call the API from here.
 */
export const API_URL = process.env.NIMBUS_API_URL || 'https://nimbus-api-omega.vercel.app/api/graphql';

export const SESSION = { access: 'nb_at', refresh: 'nb_rt', mock: 'nb_mock' } as const;

/** Access tokens last 15 minutes; the cookie goes a little sooner so a refresh happens first. */
const ACCESS_MAX_AGE = 14 * 60;
const REFRESH_MAX_AGE = 30 * 24 * 60 * 60;

export type GqlError = { message: string; extensions?: { code?: string; reason?: string; retryAfterSeconds?: number } };
export type GqlResult<T> = { data?: T | null; errors?: GqlError[] };
export type Tokens = { accessToken: string; refreshToken: string };

/**
 * Every visitor reaches the API through this server, so the API sees Vercel's few addresses.
 * These headers pass the visitor's own address on, for the API's per-visitor rate limits. The
 * API only trusts it when the shared secret matches its own NIMBUS_PROXY_SECRET, so nobody
 * else can pick an address. Without the secret the API keeps limiting by connection address.
 */
const PROXY_SECRET = process.env.NIMBUS_PROXY_SECRET || '';

export function visitorHeaders(ip: string | null | undefined): Record<string, string> {
  if (!ip) return {};
  return { 'x-nimbus-client-ip': ip, ...(PROXY_SECRET ? { 'x-nimbus-proxy-secret': PROXY_SECRET } : {}) };
}

export const cookieOptions = (maxAge: number) => ({
  httpOnly: true,
  secure: true,
  sameSite: 'lax' as const,
  path: '/',
  maxAge,
});

/** One GraphQL request to the API. Network failures and rate limits come back as errors, never throws. */
export async function rawGql<T>(query: string, variables: unknown, token?: string | null, clientIp?: string | null): Promise<GqlResult<T>> {
  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(token ? { authorization: `Bearer ${token}` } : {}),
        ...visitorHeaders(clientIp),
      },
      body: JSON.stringify({ query, variables: variables ?? {} }),
      cache: 'no-store',
    });
    if (res.status === 429) {
      return { errors: [{ message: 'Too many requests', extensions: { code: 'RATE_LIMITED', retryAfterSeconds: Number(res.headers.get('retry-after')) || 30 } }] };
    }
    return (await res.json()) as GqlResult<T>;
  } catch {
    return { errors: [{ message: 'The Nimbus API did not answer', extensions: { code: 'NETWORK' } }] };
  }
}

const REFRESH = 'mutation RefreshSession($refreshToken: String!) { refreshSession(refreshToken: $refreshToken) { accessToken refreshToken } }';

/** Trades a refresh token for a new pair. On failure, `reason` is DEMO_SESSION_EXPIRED when the demo sandbox ended. */
export async function refreshTokens(refreshToken: string, ip?: string | null): Promise<{ tokens: Tokens | null; reason: string | null; transient: boolean }> {
  const r = await rawGql<{ refreshSession?: Tokens | null }>(REFRESH, { refreshToken }, null, ip);
  const tokens = r.data?.refreshSession ?? null;
  const err = r.errors?.[0];
  const transient = !tokens && (err?.extensions?.code === 'NETWORK' || err?.extensions?.code === 'RATE_LIMITED');
  return { tokens, reason: err?.extensions?.reason ?? null, transient };
}

export const isUnauthenticated = (r: GqlResult<unknown>) => !!r.errors?.some((e) => e.extensions?.code === 'UNAUTHENTICATED');

export async function clientIp() {
  const h = await headers();
  return h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || null;
}

/** Writes the session cookies. Only callable where cookies can be set: route handlers and server actions. */
export async function setSession(tokens: Tokens) {
  const jar = await cookies();
  jar.set(SESSION.access, tokens.accessToken, cookieOptions(ACCESS_MAX_AGE));
  jar.set(SESSION.refresh, tokens.refreshToken, cookieOptions(REFRESH_MAX_AGE));
}

export async function clearSession() {
  const jar = await cookies();
  jar.delete(SESSION.access);
  jar.delete(SESSION.refresh);
}

export class SessionEnded extends Error {
  constructor(public reason: string | null) {
    super('Session ended');
  }
}

/**
 * Runs a request with the visitor's session, refreshing once when the access token is
 * missing or rejected. `canWrite` is false in server components, which can't set cookies;
 * there the proxy has already refreshed the session before the page renders.
 */
export async function sessionGql<T>(query: string, variables: unknown, opts: { canWrite: boolean }): Promise<GqlResult<T>> {
  const jar = await cookies();
  const ip = await clientIp();
  let access = jar.get(SESSION.access)?.value ?? null;
  const refresh = jar.get(SESSION.refresh)?.value ?? null;

  const renew = async () => {
    if (!refresh || !opts.canWrite) return false;
    const r = await refreshTokens(refresh, ip);
    if (r.tokens) {
      await setSession(r.tokens);
      access = r.tokens.accessToken;
      return true;
    }
    if (r.transient) return false;
    await clearSession();
    throw new SessionEnded(r.reason);
  };

  if (!access && refresh) await renew();
  let result = await rawGql<T>(query, variables, access, ip);
  if (isUnauthenticated(result) && refresh && (await renew())) result = await rawGql<T>(query, variables, access, ip);
  return result;
}

/** A typed-document requester for server code, throwing on errors like the browser client does. */
export function serverRequester(opts: { canWrite: boolean }) {
  return async <R, V>(doc: TypedDocumentString<R, V>, variables?: V): Promise<R> => {
    const r = await sessionGql<R>(doc.toString(), variables ?? {}, opts);
    const err = r.errors?.[0];
    if (err) throw Object.assign(new Error(err.message), { code: err.extensions?.code ?? 'INTERNAL_SERVER_ERROR', reason: err.extensions?.reason });
    if (!r.data) throw Object.assign(new Error('Empty response'), { code: 'INTERNAL_SERVER_ERROR' });
    return r.data;
  };
}
