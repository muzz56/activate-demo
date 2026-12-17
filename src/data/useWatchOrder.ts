'use client';

import { useEffect, useRef, useState } from 'react';
import { getSource, type LiveOrder, type OrderStatus } from '.';

/**
 * Follows an order's status through the data source: SSE on the live API (resubscribing
 * when the server closes a stream early, polling if streaming fails), timers offline.
 * Returns the last error message and a retry function.
 */
export function useWatchOrder(target: { id: string; status: OrderStatus; delivery?: 'ship' | 'pickup' | 'none'; isTerminal?: boolean } | null, onUpdate: (o: LiveOrder) => void) {
  const [error, setError] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const latest = useRef(onUpdate);
  latest.current = onUpdate;
  const id = target?.id;
  const done = !target || target.isTerminal;

  useEffect(() => {
    if (!id || done) return;
    let stop = () => {};
    let live = true;
    setError(null);
    void getSource().then((src) => {
      if (!live) return;
      stop = src.watchOrder({ id, status: target!.status, delivery: target!.delivery }, (o) => latest.current(o), setError);
    });
    return () => {
      live = false;
      stop();
    };
    // Restart only for a different order, a finished one, or a manual retry.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, done, round]);

  return { error, retry: () => setRound((r) => r + 1) };
}
