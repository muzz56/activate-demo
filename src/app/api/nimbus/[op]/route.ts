import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { OPERATIONS } from '@/server/operations';
import { API_URL, SESSION, SessionEnded, clientIp, refreshTokens, sessionGql, setSession, clearSession } from '@/server/nimbus';

/** The backend-for-frontend: one allowlisted Nimbus operation per call, with the session from httpOnly cookies. */
export const dynamic = 'force-dynamic';
/** Long enough for one order-status stream; the browser resubscribes when it ends. */
export const maxDuration = 60;
const STREAM_SECONDS = 50;

export async function POST(request: Request, ctx: { params: Promise<{ op: string }> }) {
  const { op } = await ctx.params;
  const operation = OPERATIONS[op];
  if (!operation) return NextResponse.json({ errors: [{ message: 'Unknown operation', extensions: { code: 'NOT_FOUND' } }] }, { status: 404 });
  const variables = await request.json().catch(() => ({}));

  if (operation.kind === 'subscription') return stream(operation.query, variables);

  try {
    const result = await sessionGql(operation.query, variables, { canWrite: true });
    return NextResponse.json(result, { headers: { 'cache-control': 'no-store' } });
  } catch (e) {
    if (e instanceof SessionEnded) {
      return NextResponse.json({ errors: [{ message: 'Your session ended', extensions: { code: 'UNAUTHENTICATED', reason: e.reason } }] }, { status: 401 });
    }
    throw e;
  }
}

/** Order status over SSE, proxied so the token never leaves the server. Ends cleanly before the function limit. */
async function stream(query: string, variables: unknown) {
  const jar = await cookies();
  let access = jar.get(SESSION.access)?.value ?? null;
  const refresh = jar.get(SESSION.refresh)?.value ?? null;
  if (!access && refresh) {
    const r = await refreshTokens(refresh);
    if (r.tokens) {
      await setSession(r.tokens);
      access = r.tokens.accessToken;
    } else if (!r.transient) {
      await clearSession();
      return NextResponse.json({ errors: [{ message: 'Your session ended', extensions: { code: 'UNAUTHENTICATED', reason: r.reason } }] }, { status: 401 });
    }
  }
  const ip = await clientIp();
  const ctrl = new AbortController();
  let upstream: Response;
  try {
    upstream = await fetch(API_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'text/event-stream', ...(access ? { authorization: `Bearer ${access}` } : {}), ...(ip ? { 'x-nimbus-client-ip': ip } : {}) },
      body: JSON.stringify({ query, variables }),
      signal: ctrl.signal,
      cache: 'no-store',
    });
  } catch {
    return new Response('upstream unavailable', { status: 502 });
  }
  if (!upstream.ok || !upstream.body) return new Response('upstream refused', { status: upstream.status || 502 });

  const reader = upstream.body.getReader();
  const timer = setTimeout(() => ctrl.abort(), STREAM_SECONDS * 1000);
  const body = new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        const { value, done } = await reader.read();
        if (done) {
          clearTimeout(timer);
          controller.close();
        } else controller.enqueue(value);
      } catch {
        // Our own time limit: end the stream the way the API does, so the browser resubscribes.
        clearTimeout(timer);
        controller.enqueue(new TextEncoder().encode('event: complete\ndata:\n\n'));
        controller.close();
      }
    },
    cancel() {
      clearTimeout(timer);
      ctrl.abort();
    },
  });
  return new Response(body, { headers: { 'content-type': 'text/event-stream', 'cache-control': 'no-cache, no-transform', connection: 'keep-alive' } });
}
