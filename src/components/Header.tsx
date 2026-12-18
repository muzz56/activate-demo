'use client';

import { useState } from 'react';
import { Link, useNavigate } from '../lib/router';
import { useStore, STORAGE_KEY } from '../store/useStore';
import { Dialog } from './Dialog';
import { Icon } from './ui';
import { Logo } from './Logo';
import { useTheme } from '../theme/theme';
import { SourceLabel } from './SourceLabel';
import { DemoControls } from './DemoControls';
import { getSource } from '../data';

export function TestModeRibbon() {
  return (
    <aside aria-label="Test mode notice" className="border-b border-line bg-sunken">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-2 text-caption text-muted sm:px-6">
        <p className="flex min-w-0 items-center gap-2">
          <span className="badge shrink-0 whitespace-nowrap bg-warning-soft font-semibold text-warning">Test mode</span>
          <span className="hidden xs:inline">Fictional carrier, fake data, no real payments.</span>
          <span className="whitespace-nowrap xs:hidden">Fictional data</span>
        </p>
        <div className="flex shrink-0 items-center gap-1.5">
          <SourceLabel />
          <DemoControls />
        </div>
      </div>
    </aside>
  );
}

function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const next = theme === 'light' ? 'dark' : 'light';
  return (
    <button
      type="button"
      onClick={toggle}
      className="inline-flex h-11 w-11 items-center justify-center rounded-pill text-muted transition-colors duration-fast hover:bg-raised hover:text-ink"
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
    >
      <Icon name={theme === 'light' ? 'moon' : 'sun'} className="h-5 w-5" />
    </button>
  );
}

export function Header() {
  const hasAccount = useStore((s) => !!s.account);
  const reset = useStore((s) => s.reset);
  const navigate = useNavigate();
  const [confirm, setConfirm] = useState(false);

  const doReset = () => {
    void getSource().then((s) => s.signOut());
    reset();
    localStorage.removeItem(STORAGE_KEY);
    setConfirm(false);
    navigate('/');
  };

  return (
    <header className="border-b border-line bg-bg">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-5 sm:px-6">
        <Link to="/" className="flex h-11 items-center rounded-xs text-ink" aria-label="Nimbus Mobile, home">
          <Logo />
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1">
          <Link to="/plans" className="hidden h-11 items-center rounded-xs px-4 text-[15px] font-semibold text-muted transition-colors duration-fast hover:text-ink md:inline-flex relative after:absolute after:inset-x-4 after:bottom-2 after:h-0.5 after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-fast after:ease-out after:content-[''] hover:after:scale-x-100">
            Plans
          </Link>
          <Link to="/phones" className="hidden h-11 items-center rounded-xs px-4 text-[15px] font-semibold text-muted transition-colors duration-fast hover:text-ink md:inline-flex relative after:absolute after:inset-x-4 after:bottom-2 after:h-0.5 after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-fast after:ease-out after:content-[''] hover:after:scale-x-100">
            Phones
          </Link>
          {hasAccount && (
            <Link to="/account" className="hidden h-11 items-center rounded-xs px-4 text-[15px] font-semibold text-ink transition-colors duration-fast xs:inline-flex relative after:absolute after:inset-x-4 after:bottom-2 after:h-0.5 after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-fast after:ease-out after:content-[''] hover:after:scale-x-100">
              My account
            </Link>
          )}
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setConfirm(true)}
            className="inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-pill px-3 text-[15px] font-semibold text-muted transition-colors duration-fast hover:bg-raised hover:text-ink sm:px-4"
            aria-label="Reset demo"
          >
            <Icon name="reset" className="h-[18px] w-[18px]" />
            <span className="hidden sm:inline">Reset demo</span>
          </button>
        </nav>
      </div>
      <Dialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Reset the demo?"
        footer={
          <>
            <button type="button" className="btn-ghost" onClick={() => setConfirm(false)}>
              Cancel
            </button>
            <button type="button" className="btn-primary" onClick={doReset}>
              Reset everything
            </button>
          </>
        }
      >
        <p className="text-muted">This clears your plan, SIM, account, test card and orders from this browser so you can start over.</p>
      </Dialog>
    </header>
  );
}
