import { create } from 'zustand';
import { createApiSource } from './api-source';
import { mockSource } from './mock-source';
import type { NimbusSource, SourceKind } from './source';

export * from './source';

/** Set for production builds in .env; unset means the offline demo, as before. */
export const API_URL = (import.meta.env.VITE_NIMBUS_API_URL as string | undefined) || '';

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

const params = new URLSearchParams(globalThis.location?.search ?? '');
const forcedMock = params.has('mock');
const realtime = params.has('poll') ? 'poll' : 'sse';

let signedOutHandler: (reason: string | null) => void = () => {};
/** Called when the API refresh token is rejected and the visitor must sign in again. */
export const onSignedOut = (fn: (reason: string | null) => void) => {
  signedOutHandler = fn;
};

/** One health probe; null when the API or its database isn't answering in time. */
async function probe(url: string, timeoutMs: number): Promise<number | null> {
  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(), timeoutMs);
  const started = performance.now();
  try {
    const res = await fetch(url.replace(/\/graphql$/, '/health'), { signal: ctrl.signal, cache: 'no-store' });
    if (!res.ok) return null;
    const body = (await res.json()) as { ok?: boolean; database?: boolean };
    return body.ok !== false && body.database !== false ? Math.round(performance.now() - started) : null;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

/**
 * Up to 10 seconds, because a sleeping database can take a few seconds to wake. A quick
 * failure gets one more try; a dead network still falls back to the offline demo at once.
 */
async function healthy(url: string): Promise<number | null> {
  const deadline = performance.now() + 10_000;
  const first = await probe(url, 10_000);
  if (first !== null) return first;
  const left = deadline - performance.now();
  if (left < 1500) return null;
  await new Promise((r) => window.setTimeout(r, 500));
  return probe(url, left - 500);
}

let picked: Promise<NimbusSource> | null = null;

/**
 * The live API when configured and healthy; otherwise the offline demo. Decided once per
 * page load and never flipped mid-journey: a quote made on the API doesn't exist offline.
 */
export function getSource(): Promise<NimbusSource> {
  picked ??= (async () => {
    const done = (source: NimbusSource, reason: SourceReason, latencyMs: number | null = null) => {
      useSourceStatus.setState({ phase: 'ready', kind: source.kind, reason, latencyMs });
      return source;
    };
    if (!API_URL) return done(mockSource, 'unconfigured');
    if (forcedMock) return done(mockSource, 'forced');
    const ms = await healthy(API_URL);
    if (ms === null) return done(mockSource, 'unreachable');
    return done(createApiSource(API_URL, { onSignedOut: (reason) => signedOutHandler(reason), realtime }), 'live', ms);
  })();
  return picked;
}

/** Links that reload the app on the other source. Progress on the old source is set aside. */
export function sourceSwitchUrl(to: SourceKind) {
  const url = new URL(window.location.href);
  if (to === 'mock') url.searchParams.set('mock', '1');
  else url.searchParams.delete('mock');
  return url.toString();
}
