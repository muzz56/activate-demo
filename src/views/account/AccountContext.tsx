'use client';

import { createContext, useContext } from 'react';
import { useHydrated, useStore } from '../../store/useStore';
import type { Account } from '../../store/types';

/**
 * The account the server fetched for this request. Screens render from it on the server and
 * on the first client render; after the saved state loads, the store (which the shell has
 * filled from the same data) takes over, so local changes show at once.
 */
export const ServerAccount = createContext<Account | null>(null);

export function useMaybeAccount(): Account | null {
  const fromServer = useContext(ServerAccount);
  const hydrated = useHydrated();
  const stored = useStore((s) => s.account);
  return (hydrated ? stored : null) ?? fromServer;
}

/** For screens inside the account shell, which only renders them once there is an account. */
export function useAccount(): Account {
  return useMaybeAccount()!;
}
