import 'server-only';
import * as Docs from '@/data/gql/graphql';

/**
 * The operations the browser may run, by name. The browser sends a name and variables;
 * the query text comes from this allowlist (persisted operations), so the server only ever
 * forwards Activate's own queries. Auth runs in server actions, never through here.
 */
const SERVER_ONLY = new Set(['VerifySignInCode', 'RefreshSession', 'SignOut']);

export type Operation = { name: string; kind: 'query' | 'mutation' | 'subscription'; query: string };

export const OPERATIONS: Record<string, Operation> = Object.fromEntries(
  (Object.values(Docs) as unknown[])
    .filter((d): d is Docs.TypedDocumentString<unknown, unknown> => d instanceof Docs.TypedDocumentString)
    .map((d) => {
      const query = d.toString();
      const m = query.match(/^\s*(query|mutation|subscription)\s+(\w+)/);
      return m ? { name: m[2], kind: m[1] as Operation['kind'], query } : null;
    })
    .filter((o): o is Operation => !!o && !SERVER_ONLY.has(o.name))
    .map((o) => [o.name, o]),
);
