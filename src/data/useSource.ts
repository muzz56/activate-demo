'use client';

import { useEffect, useState } from 'react';
import { getSource, type NimbusSource } from '.';

/** The picked data source, or null while the health check is still running. */
export function useSource(): NimbusSource | null {
  const [source, setSource] = useState<NimbusSource | null>(null);
  useEffect(() => {
    let live = true;
    void getSource().then((s) => live && setSource(s));
    return () => {
      live = false;
    };
  }, []);
  return source;
}
