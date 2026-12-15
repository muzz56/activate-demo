import { useEffect, useState } from 'react';

export type Theme = 'light' | 'dark';
const KEY = 'nimbus-theme';
const media = () => window.matchMedia('(prefers-color-scheme: light)');

function stored(): Theme | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'light' || v === 'dark' ? v : null;
  } catch {
    return null;
  }
}

export const systemTheme = (): Theme => (media().matches ? 'light' : 'dark');

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#F4F5F7' : '#0B0D12');
}

/** Theme follows the OS until the visitor picks one; the pick is kept apart from demo data so Reset doesn't flip it. */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => stored() ?? systemTheme());
  useEffect(() => apply(theme), [theme]);
  useEffect(() => {
    const m = media();
    const onChange = () => {
      if (!stored()) setTheme(systemTheme());
    };
    m.addEventListener('change', onChange);
    return () => m.removeEventListener('change', onChange);
  }, []);
  const toggle = () => {
    const next: Theme = theme === 'light' ? 'dark' : 'light';
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* private mode: still switch for this visit */
    }
    setTheme(next);
  };
  return { theme, toggle };
}
