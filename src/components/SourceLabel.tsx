'use client';

import { useState } from 'react';
import { API_HOST, sourceSwitchUrl, useSourceStatus } from '../data';
import { Dialog } from './Dialog';
import { Icon } from './ui';

const host = API_HOST;

/**
 * Says where the data on screen comes from: the live Nimbus API or the offline demo.
 * A quiet status line in the test-mode strip, with details one click away.
 */
export function SourceLabel() {
  const { phase, kind, reason, latencyMs } = useSourceStatus();
  const [open, setOpen] = useState(false);

  const label = phase === 'checking' ? 'Connecting…' : kind === 'api' ? 'Live data' : 'Offline demo';
  const dot =
    phase === 'checking' ? 'border border-subtle bg-transparent' : kind === 'api' ? 'bg-success' : 'border-[1.5px] border-muted bg-transparent';

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        disabled={phase === 'checking'}
        aria-haspopup="dialog"
        aria-label={`Data source: ${label}. Details`}
        className="relative -my-1 inline-flex min-h-[32px] shrink-0 after:absolute after:inset-x-0 after:-inset-y-1.5 after:content-[''] items-center gap-2 whitespace-nowrap rounded-pill px-2.5 text-caption font-medium text-muted transition-colors duration-fast hover:bg-raised hover:text-ink disabled:cursor-default disabled:hover:bg-transparent"
      >
        <span aria-hidden="true" className={`h-2 w-2 rounded-full ${dot}`} />
        <span aria-live="polite">{label}</span>
        {phase === 'ready' && <Icon name="info" className="hidden h-3.5 w-3.5 opacity-70 xs:block" />}
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} title={kind === 'api' ? 'You’re using live data' : 'You’re using the offline demo'}>
        <div className="space-y-4 text-sm">
          {kind === 'api' ? (
            <>
              <p className="text-muted">
                Sign-in codes, quotes, payments with test cards, orders and the account dashboard come from the Nimbus GraphQL API, through this app&rsquo;s server.
                Your session stays in a secure cookie the page can&rsquo;t read. Order status streams in over server-sent events, with polling as a fallback.
              </p>
              <dl className="divide-y divide-line rounded-md border border-line [&>div]:flex [&>div]:justify-between [&>div]:gap-4 [&>div]:px-4 [&>div]:py-3">
                <div>
                  <dt className="text-muted">Service</dt>
                  <dd className="num truncate font-medium">{host}</dd>
                </div>
                <div>
                  <dt className="text-muted">Route</dt>
                  <dd className="font-medium">Browser → Activate server → API</dd>
                </div>
                <div>
                  <dt className="text-muted">Health check</dt>
                  <dd className="num font-medium text-success">{latencyMs !== null ? `OK in ${latencyMs} ms` : 'OK'}</dd>
                </div>
                <div>
                  <dt className="text-muted">Data</dt>
                  <dd className="font-medium">Fictional, test cards only</dd>
                </div>
              </dl>
              <p className="text-muted">Add-ons, funds, transfers and referrals still run in this browser on top of the live account.</p>
              <a href={sourceSwitchUrl('mock')} className="btn-ghost">
                Use the offline demo instead
              </a>
            </>
          ) : (
            <>
              <p className="text-muted">
                {reason === 'unreachable'
                  ? 'We couldn’t reach the live Nimbus service, so everything runs in this browser instead. The journeys work the same way.'
                  : reason === 'forced'
                    ? 'You asked for the offline demo, so everything runs in this browser. Nothing is sent anywhere.'
                    : 'This build has no live service configured, so everything runs in this browser.'}
              </p>
              <p className="text-muted">Saved progress from one mode doesn’t carry over to the other.</p>
              <a href={sourceSwitchUrl('api')} className="btn-secondary">
                <Icon name="refresh" className="h-4 w-4" />
                {reason === 'unreachable' ? 'Try live data again' : 'Use live data'}
              </a>
            </>
          )}
        </div>
      </Dialog>
    </>
  );
}
