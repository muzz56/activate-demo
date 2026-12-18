'use client';

import { useEffect, useState } from 'react';

export type Theme = 'light' | 'dark';
const KEY = 'nimbus-theme';

function stored(): Theme | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'light' || v === 'dark' ? v : null;
  } catch {
    return null;
  }
}

/** Without a saved choice the site is dark, whatever the system setting. */
const DEFAULT_THEME: Theme = 'dark';

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#F8F5F2' : '#151312');
}

/** Dark until the visitor picks a theme; the pick is kept apart from demo data so Reset doesn't flip it. */
export function useTheme() {
  // Unknown during server rendering; the inline script in the root layout already set it on <html>.
  const [theme, setTheme] = useState<Theme | null>(null);
  useEffect(() => {
    const current = document.documentElement.dataset.theme;
    setTheme(current === 'light' || current === 'dark' ? current : (stored() ?? DEFAULT_THEME));
  }, []);
  useEffect(() => {
    if (theme) apply(theme);
  }, [theme]);
  const toggle = () => {
    const next: Theme = (theme ?? DEFAULT_THEME) === 'light' ? 'dark' : 'light';
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* private mode: still switch for this visit */
    }
    setTheme(next);
  };
  return { theme, toggle };
}
