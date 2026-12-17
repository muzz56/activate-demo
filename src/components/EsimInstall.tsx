'use client';

import { useEffect, useRef, useState } from 'react';
import { Icon, ProgressBar } from './ui';
import { QrCode } from './QrCode';
import type { EsimStatus } from '../store/types';

/**
 * Simulated eSIM profile download. Used at activation and when moving the
 * eSIM to a new phone after an upgrade.
 */
export function EsimInstall({
  status,
  activationCode,
  onStatus,
  installLabel = 'Install on this phone',
  doneTitle = 'Profile installed',
  doneBody = 'Your eSIM is on the phone and your line is live.',
  showQr = true,
  remote,
}: {
  status: EsimStatus;
  activationCode: string;
  onStatus: (s: EsimStatus) => void;
  installLabel?: string;
  doneTitle?: string;
  doneBody?: string;
  showQr?: boolean;
  /** Server-driven install (live API): progress comes from the order stream, not a timer. */
  remote?: { progress: number; failed: string | null; onRetry: () => void; retrying: boolean };
}) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState('');
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    // A download cut short by a reload starts over.
    if (status === 'downloading' && !remote) onStatus('idle');
    return () => window.clearInterval(timer.current);
    // Run once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const install = () => {
    onStatus('downloading');
    setProgress(0);
    let p = 0;
    timer.current = window.setInterval(() => {
      p = Math.min(100, p + 4 + Math.random() * 9);
      setProgress(p);
      setPhase(p < 25 ? 'Connecting to profile server' : p < 70 ? 'Downloading eSIM profile' : p < 100 ? 'Installing profile' : 'Done');
      if (p >= 100) {
        window.clearInterval(timer.current);
        onStatus('installed');
      }
    }, 200);
  };

  return (
    <div className={`grid gap-6 ${showQr ? 'sm:grid-cols-[200px_minmax(0,1fr)] sm:items-start' : ''}`}>
      {showQr && (
        <div className="mx-auto w-full max-w-[200px]">
          <QrCode value={activationCode} label="QR code for your Nimbus eSIM profile" />
          <p className="mt-2 text-center text-caption text-muted">Or scan with the phone's camera</p>
        </div>
      )}
      <div className="min-w-0">
        {showQr && (
          <div className="mb-4">
            <p className="text-caption text-muted">Manual activation code</p>
            <code className="mt-1 block break-all rounded-sm bg-sunken px-3 py-2.5 font-mono text-caption text-ink">{activationCode}</code>
          </div>
        )}
        <div aria-live="polite">
          {remote?.failed && (
            <div className="rounded-md bg-danger-soft p-4 text-sm">
              <p className="flex items-center gap-2 font-semibold">
                <Icon name="alert" className="h-4 w-4 text-danger" />
                The eSIM didn't install
              </p>
              <p className="mt-1 text-muted">{remote.failed} Your line is safe. Try the install again.</p>
              <button type="button" className="btn-secondary btn-sm mt-3" onClick={remote.onRetry} disabled={remote.retrying}>
                <Icon name="refresh" className="h-4 w-4" />
                {remote.retrying ? 'Retrying…' : 'Try the install again'}
              </button>
            </div>
          )}
          {remote && !remote.failed && status !== 'installed' && (
            <div>
              <ProgressBar value={remote.progress} label="eSIM download" />
              <p className="mt-2 text-sm text-muted">
                {remote.progress < 25 ? 'Requesting your eSIM profile' : remote.progress < 70 ? 'Downloading eSIM profile' : 'Installing profile'}…
              </p>
            </div>
          )}
          {!remote && status === 'idle' && (
            <button type="button" className="btn-primary" onClick={install}>
              <Icon name="download" className="h-4 w-4" />
              {installLabel}
            </button>
          )}
          {!remote && status === 'downloading' && (
            <div>
              <ProgressBar value={progress} label="eSIM download" />
              <p className="mt-2 text-sm text-muted">{phase || 'Connecting to profile server'}…</p>
            </div>
          )}
          {status === 'installed' && (
            <div className="flex items-center gap-3 rounded-md bg-success-soft p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-success text-surface motion-safe:animate-enter">
                <Icon name="check" className="h-5 w-5" />
              </span>
              <div>
                <p className="font-semibold">{doneTitle}</p>
                <p className="text-sm text-muted">{doneBody}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
