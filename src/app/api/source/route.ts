import { NextResponse } from 'next/server';
import { API_URL } from '@/server/nimbus';

/**
 * Is the live API usable right now? Checked from the server, since the browser talks only to
 * this app. Up to 10 seconds, because a sleeping database can take a few seconds to wake.
 */
export const dynamic = 'force-dynamic';

async function probe(timeoutMs: number) {
  const started = Date.now();
  try {
    const res = await fetch(API_URL.replace(/\/graphql$/, '/health'), { signal: AbortSignal.timeout(timeoutMs), cache: 'no-store' });
    if (!res.ok) return null;
    const body = (await res.json()) as { ok?: boolean; database?: boolean };
    return body.ok !== false && body.database !== false ? Date.now() - started : null;
  } catch {
    return null;
  }
}

export async function GET() {
  const deadline = Date.now() + 10_000;
  let ms = await probe(10_000);
  if (ms === null && deadline - Date.now() > 1500) ms = await probe(deadline - Date.now() - 200);
  return NextResponse.json(
    { live: ms !== null, latencyMs: ms, host: new URL(API_URL).host },
    { headers: { 'cache-control': 'no-store' } },
  );
}
