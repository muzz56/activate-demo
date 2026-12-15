import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore, STORAGE_KEY } from '../store/useStore';
import { Dialog } from './Dialog';
import { Icon } from './ui';
import { Logo } from './Logo';

export function TestModeRibbon() {
  return (
    <aside aria-label="Test mode notice" className="bg-warm text-bg">
      <p className="mx-auto flex max-w-6xl items-center justify-center gap-2 px-4 py-1.5 text-center text-xs font-bold tracking-wide sm:text-[13px]">
        <span className="rounded bg-bg px-1.5 py-0.5 font-mono text-[11px] uppercase tracking-widest text-warm">Test mode</span>
        <span>Demo only: fictional carrier, fake data, no real payments.</span>
      </p>
    </aside>
  );
}

export function Header() {
  const hasAccount = useStore((s) => !!s.account);
  const reset = useStore((s) => s.reset);
  const navigate = useNavigate();
  const [confirm, setConfirm] = useState(false);

  const doReset = () => {
    reset();
    localStorage.removeItem(STORAGE_KEY);
    setConfirm(false);
    navigate('/');
  };

  return (
    <header className="border-b border-line/70 bg-bg/70 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 rounded-lg" aria-label="Nimbus Mobile, home">
          <Logo />
          <span className="whitespace-nowrap text-lg font-extrabold tracking-tight">
            Nimbus<span className="hidden text-accent xs:inline"> Mobile</span>
          </span>
        </Link>
        <nav aria-label="Demo" className="flex items-center gap-1 sm:gap-2">
          {hasAccount && (
            <Link to="/account" className="btn-quiet whitespace-nowrap">
              My account
            </Link>
          )}
          <button type="button" onClick={() => setConfirm(true)} className="btn-ghost min-h-[40px] whitespace-nowrap px-3 py-1.5 text-sm" aria-label="Reset demo">
            <Icon name="refresh" className="h-4 w-4" />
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
