import type { TypedDocumentString } from './gql/graphql';

/**
 * A small typed GraphQL client for the Nimbus API.
 *
 * It follows the reference Apollo setup in nimbus-api (packages/client/src/apollo.ts):
 * a Bearer access token on every request, one single-flight refresh on UNAUTHENTICATED,
 * and subscriptions over GraphQL-over-SSE. Activate keeps its state in Zustand, so it
 * doesn't need Apollo's cache; plain fetch keeps the bundle small.
 */

export interface Tokens {
  accessToken: string;
  refreshToken: string;
}

const TOKENS_KEY = 'nimbus.tokens';

export const tokenStore = {
  get(): Tokens | null {
    try {
      const raw = localStorage.getItem(TOKENS_KEY);
      return raw ? (JSON.parse(raw) as Tokens) : null;
    } catch {
      return null;
    }
  },
  set(t: Tokens) {
    localStorage.setItem(TOKENS_KEY, JSON.stringify(t));
  },
  clear() {
    localStorage.removeItem(TOKENS_KEY);
  },
};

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

export function createClient(uri: string, onSignedOut: (reason: string | null) => void) {
  let refreshing: Promise<string | null> | null = null;

  /** One refresh at a time; concurrent failures wait for the same promise. */
  const refresh = () =>
    (refreshing ??= (async () => {
      try {
        const current = tokenStore.get();
        if (!current?.refreshToken) return null;
        const res = await fetch(uri, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            query: 'mutation RefreshSession($refreshToken: String!) { refreshSession(refreshToken: $refreshToken) { accessToken refreshToken } }',
            variables: { refreshToken: current.refreshToken },
          }),
        });
        const json = (await res.json()) as GqlResponse<{ refreshSession?: Tokens }>;
        const next = json.data?.refreshSession;
        if (!next) {
          // DEMO_SESSION_EXPIRED: the demo sandbox ended, so a sign-in gets a fresh copy.
          tokenStore.clear();
          onSignedOut(json.errors?.[0]?.extensions?.reason ?? null);
          return null;
        }
        tokenStore.set(next);
        return next.accessToken;
      } catch {
        tokenStore.clear();
        onSignedOut(null);
        return null;
      } finally {
        refreshing = null;
      }
    })());

  const headers = (token?: string | null): Record<string, string> => {
    const t = token ?? tokenStore.get()?.accessToken;
    return { 'content-type': 'application/json', ...(t ? { authorization: `Bearer ${t}` } : {}) };
  };

  async function post<T>(query: string, variables: unknown, token?: string | null): Promise<GqlResponse<T>> {
    let res: Response;
    try {
      res = await fetch(uri, { method: 'POST', headers: headers(token), body: JSON.stringify({ query, variables }) });
    } catch {
      throw new ApiError('NETWORK', 'Network request failed');
    }
    if (res.status === 429) throw new ApiError('RATE_LIMITED', 'Too many requests', Number(res.headers.get('retry-after')) || undefined);
    try {
      return (await res.json()) as GqlResponse<T>;
    } catch {
      throw new ApiError(res.status >= 500 ? 'INTERNAL_SERVER_ERROR' : 'NETWORK', `Unexpected response (${res.status})`);
    }
  }

  async function request<TResult, TVariables>(doc: TypedDocumentString<TResult, TVariables>, variables?: TVariables): Promise<TResult> {
    const query = doc.toString();
    let json = await post<TResult>(query, variables ?? {});
    if (json.errors?.some((e) => e.extensions?.code === 'UNAUTHENTICATED') && tokenStore.get()) {
      const token = await refresh();
      if (token) json = await post<TResult>(query, variables ?? {}, token);
    }
    const err = json.errors?.[0];
    if (err) throw new ApiError(err.extensions?.code ?? 'INTERNAL_SERVER_ERROR', err.message, err.extensions?.retryAfterSeconds);
    if (!json.data) throw new ApiError('INTERNAL_SERVER_ERROR', 'Empty response');
    return json.data;
  }

  /**
   * GraphQL over SSE (distinct connections mode). Calls onNext for each event and onComplete
   * when the server ends the stream, which it does at a terminal state or after about
   * 50 seconds. Rejects onError when the stream can't be opened or breaks.
   */
  function subscribe<TResult, TVariables>(
    doc: TypedDocumentString<TResult, TVariables>,
    variables: TVariables,
    handlers: { onNext: (data: TResult) => void; onComplete: () => void; onError: (e: unknown) => void },
  ): () => void {
    const ctrl = new AbortController();
    (async () => {
      const res = await fetch(uri, {
        method: 'POST',
        headers: { ...headers(), accept: 'text/event-stream' },
        body: JSON.stringify({ query: doc.toString(), variables }),
        signal: ctrl.signal,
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
