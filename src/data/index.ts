import { create } from 'zustand';
import type { NimbusSource, SourceKind } from './source';

export * from './source';

/** Shown in the data source dialog; the browser itself only talks to this app's server. */
export const API_HOST = process.env.NEXT_PUBLIC_NIMBUS_API_HOST || 'nimbus-api-omega.vercel.app';

export type SourceReason = 'live' | 'forced' | 'unreachable' | 'unconfigured';

export interface SourceStatus {
  phase: 'checking' | 'ready';
  kind: SourceKind | null;
  reason: SourceReason | null;
  /** Health-check round trip, for the data source dialog. */
  latencyMs: number | null;
  /** Why the API session ended, for the banner that asks the visitor to sign in again. */
  signedOut: 'expired' | 'ended' | null;
}

export const useSourceStatus = create<SourceStatus>(() => ({ phase: 'checking', kind: null, reason: null, latencyMs: null, signedOut: null }));

/**
 * The offline choice is remembered in a cookie for the visit, so `?mock` survives client-side
 * navigation and reloads, and the proxy lets offline accounts into /account. `?live` undoes it.
 */
const MOCK_COOKIE = 'nb_mock';
const readMockCookie = () => (typeof document === 'undefined' ? null : (document.cookie.match(/(?:^|; )nb_mock=([^;]*)/)?.[1] ?? null));
const writeMockCookie = (value: 'forced' | 'unreachable' | null) => {
  if (typeof document === 'undefined') return;
  document.cookie = value ? `${MOCK_COOKIE}=${value}; path=/; SameSite=Lax` : `${MOCK_COOKIE}=; path=/; max-age=0; SameSite=Lax`;
};

let signedOutHandler: (reason: string | null) => void = () => {};
/** Called when the API refresh token is rejected and the visitor must sign in again. */
export const onSignedOut = (fn: (reason: string | null) => void) => {
  signedOutHandler = fn;
};

/** The server checks the API's health; the browser only asks this app. Null when it isn't usable. */
async function healthy(): Promise<number | null> {
  try {
    const res = await fetch('/api/source', { cache: 'no-store', signal: AbortSignal.timeout(12_000) });
    if (!res.ok) return null;
    const body = (await res.json()) as { live?: boolean; latencyMs?: number | null };
    return body.live ? (body.latencyMs ?? 0) : null;
  } catch {
    return null;
  }
}

let picked: Promise<NimbusSource> | null = null;

/**
 * The live API when configured and healthy; otherwise the offline demo. Decided once per
 * page load and never flipped mid-journey: a quote made on the API doesn't exist offline.
 * Both sources load on demand, so first paint doesn't wait on the GraphQL layer or seed data.
 */
export function getSource(): Promise<NimbusSource> {
  picked ??= (async () => {
    const done = (source: NimbusSource, reason: SourceReason, latencyMs: number | null = null) => {
      useSourceStatus.setState({ phase: 'ready', kind: source.kind, reason, latencyMs });
      return source;
    };
    const params = new URLSearchParams(window.location.search);
    const realtime = params.has('poll') ? 'poll' : 'sse';
    if (params.has('live')) writeMockCookie(null);
    if (params.has('mock') || (!params.has('live') && readMockCookie() === 'forced')) {
      writeMockCookie('forced');
      return done((await import('./mock-source')).mockSource, 'forced');
    }
    const [ms, api] = await Promise.all([healthy(), import('./api-source').catch(() => null)]);
    if (ms === null || !api) {
      writeMockCookie('unreachable');
      return done((await import('./mock-source')).mockSource, 'unreachable');
    }
    writeMockCookie(null);
    return done(api.createApiSource({ onSignedOut: (reason) => signedOutHandler(reason), realtime }), 'live', ms);
  })();
  return picked;
}

/** Links that reload the app on the other source. Progress on the old source is set aside. */
export function sourceSwitchUrl(to: SourceKind) {
  // A fresh load picks the source again; the query string tells it which one.
  return to === 'mock' ? '/?mock' : '/?live';
}
