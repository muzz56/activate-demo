import type { TypedDocumentString } from './gql/graphql';

/**
 * The browser's GraphQL client. It never talks to the Nimbus API directly and never sees a
 * token: each call goes to this app's own route handler (/api/nimbus/<operation>) by
 * operation name, and the server adds the session from httpOnly cookies. Activate keeps its
 * state in Zustand, so it doesn't need Apollo's cache.
 */

const opName = (doc: { toString(): string }) => doc.toString().match(/^\s*(?:query|mutation|subscription)\s+(\w+)/)?.[1] ?? 'unknown';

/** Codes from the API's error contract, plus NETWORK for a request that never got an answer. */
export type ApiErrorCode =
  | 'UNAUTHENTICATED'
  | 'NOT_FOUND'
  | 'BAD_USER_INPUT'
  | 'CONFLICT'
  | 'RATE_LIMITED'
  | 'SERVICE_UNAVAILABLE'
  | 'INTERNAL_SERVER_ERROR'
  | 'NETWORK';

export class ApiError extends Error {
  constructor(
    public code: ApiErrorCode | string,
    message: string,
    public retryAfterSeconds?: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** What the customer reads when a request fails outside the business-outcome unions. */
export function friendlyError(e: unknown): string {
  if (e instanceof ApiError) {
    switch (e.code) {
      case 'NETWORK':
        return "We couldn't reach Nimbus. Check your connection and try again.";
      case 'RATE_LIMITED':
        return `That's a lot of requests in a short time. Try again in ${e.retryAfterSeconds ?? 30} seconds.`;
      case 'SERVICE_UNAVAILABLE':
        return 'One of our systems is busy right now. Try again in a minute.';
      case 'UNAUTHENTICATED':
        return 'Your session ended. Sign in again to carry on.';
      case 'NOT_FOUND':
        return "We couldn't find that. It may have been removed.";
      case 'CONFLICT':
        return 'Something changed while you were on this page. Refresh and try again.';
      default:
        return 'Something went wrong on our side. Try again in a moment.';
    }
  }
  return 'Something went wrong. Try again in a moment.';
}

type GqlResponse<T> = { data?: T | null; errors?: { message: string; extensions?: { code?: string; retryAfterSeconds?: number; reason?: string } }[] };

export function createClient(onSignedOut: (reason: string | null) => void) {
  async function post<T>(name: string, variables: unknown, accept?: string): Promise<{ res: Response; json?: GqlResponse<T> }> {
    let res: Response;
    try {
      res = await fetch(`/api/nimbus/${name}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', ...(accept ? { accept } : {}) },
        body: JSON.stringify(variables ?? {}),
        credentials: 'same-origin',
      });
    } catch {
      throw new ApiError('NETWORK', 'Network request failed');
    }
    return { res };
  }

  async function request<TResult, TVariables>(doc: TypedDocumentString<TResult, TVariables>, variables?: TVariables): Promise<TResult> {
    const { res } = await post<TResult>(opName(doc), variables);
    if (res.status === 429) throw new ApiError('RATE_LIMITED', 'Too many requests', Number(res.headers.get('retry-after')) || undefined);
    let json: GqlResponse<TResult>;
    try {
      json = (await res.json()) as GqlResponse<TResult>;
    } catch {
      throw new ApiError(res.status >= 500 ? 'INTERNAL_SERVER_ERROR' : 'NETWORK', `Unexpected response (${res.status})`);
    }
    const err = json.errors?.[0];
    if (err?.extensions?.code === 'UNAUTHENTICATED' && res.status === 401) onSignedOut(err.extensions.reason ?? null);
    if (err) throw new ApiError(err.extensions?.code ?? 'INTERNAL_SERVER_ERROR', err.message, err.extensions?.retryAfterSeconds);
    if (!json.data) throw new ApiError('INTERNAL_SERVER_ERROR', 'Empty response');
    return json.data;
  }

  /**
   * GraphQL over SSE (distinct connections mode). Calls onNext for each event and onComplete
   * when the server ends the stream, at a terminal state or after about 50 seconds (this
   * app's route handler proxies the API's stream). Rejects onError when the stream can't be opened or breaks.
   */
  function subscribe<TResult, TVariables>(
    doc: TypedDocumentString<TResult, TVariables>,
    variables: TVariables,
    handlers: { onNext: (data: TResult) => void; onComplete: () => void; onError: (e: unknown) => void },
  ): () => void {
    const ctrl = new AbortController();
    (async () => {
      const res = await fetch(`/api/nimbus/${opName(doc)}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'text/event-stream' },
        body: JSON.stringify(variables ?? {}),
        signal: ctrl.signal,
        credentials: 'same-origin',
      });
      if (!res.ok || !res.body || !res.headers.get('content-type')?.includes('text/event-stream')) throw new ApiError('NETWORK', `Stream refused (${res.status})`);
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() ?? '';
        for (const raw of events) {
          const lines = raw.split('\n');
          const event = lines.find((l) => l.startsWith('event:'))?.slice(6).trim();
          const data = lines
            .filter((l) => l.startsWith('data:'))
            .map((l) => l.slice(5).trim())
            .join('\n');
          if (event === 'complete') {
            handlers.onComplete();
            return;
          }
          if (event === 'next' && data) {
            const payload = JSON.parse(data) as GqlResponse<TResult>;
            if (payload.errors?.length) throw new ApiError(payload.errors[0].extensions?.code ?? 'INTERNAL_SERVER_ERROR', payload.errors[0].message);
            if (payload.data) handlers.onNext(payload.data);
          }
        }
      }
      handlers.onComplete();
    })().catch((e) => {
      if (!ctrl.signal.aborted) handlers.onError(e);
    });
    return () => ctrl.abort();
  }

  return { request, subscribe };
}

export type NimbusClient = ReturnType<typeof createClient>;
