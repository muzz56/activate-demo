'use client';

import { useState } from 'react';
import { Link, useNavigate } from '../lib/router';
import { FLOW_STEPS, flowStarted, initialFlow, resumeStep, useStore } from '../store/useStore';
import { PageTitle } from '../components/PageTitle';
import { Amount, Figure, Icon, Notice, Spinner } from '../components/ui';
import { Mark } from '../components/Logo';
import { PLANS, fmtAllowance, type Plan } from '../data/catalog';
import { getSource, sourceSwitchUrl, useSourceStatus } from '../data';


const STEPS = [
  { title: 'Pick a plan', body: 'From $25 a month, or free for 30 days. Change it any time from your account.' },
  { title: 'Get your SIM', body: 'Download an eSIM in about a minute, have a SIM mailed for $5, or use one you already have.' },
  { title: 'Keep your number', body: 'We move it from your old carrier for you. It usually takes under an hour.' },
];

const JOURNEYS = [
  { title: 'Sign up and activate', body: 'Plan, account, SIM choice, shipping, checkout and eSIM install. Leave and come back any time.', to: '/plans', cta: 'Start' },
  { title: 'Manage an account', body: 'Usage, add-ons cart, balance, auto-pay, history, promos, referrals and number transfers.', action: 'explore', cta: 'Open' },
  { title: 'Upgrade a phone', body: 'Eligibility, trade-in, 0% financing, delivery or store pickup and an order tracker.', action: 'upgrade', cta: 'Open' },
] as const;

/** A small, honest preview of the account home, built from the same tokens as the real screen. */
function AccountPreview() {
  const used = 15.2;
  const total = 40;
  const r = 44;
  const c = 2 * Math.PI * r;
  return (
    <div aria-hidden="true" className="relative mx-auto w-full max-w-[22rem]">
      <div className="panel overflow-hidden rounded-xl p-0 shadow-2">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Mark className="h-4 w-auto" />
            <span className="text-sm font-semibold">Breeze · (415) 555-0134</span>
          </div>
          <span className="badge bg-success-soft font-semibold text-success">Active</span>
        </div>
        <div className="flex items-center gap-5 px-5 py-5">
          <svg viewBox="0 0 100 100" className="h-[104px] w-[104px] shrink-0 -rotate-90">
            <circle cx="50" cy="50" r={r} fill="none" stroke="var(--nb-raised)" strokeWidth="9" />
            <circle cx="50" cy="50" r={r} fill="none" stroke="var(--nb-brand)" strokeWidth="9" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (used / total)} />
          </svg>
          <div>
            <p className="num font-display text-[30px] font-bold leading-9 tracking-[-0.025em]">
              <Figure value="24.8" />
              <span className="ml-1 text-lg text-muted">GB</span>
            </p>
            <p className="text-sm text-muted">left of 40 GB</p>
            <p className="mt-2 text-sm text-muted">Renews Jan 2</p>
          </div>
        </div>
        <ul className="divide-y divide-line border-t border-line text-sm">
          <li className="flex items-center justify-between px-5 py-3">
            <span className="text-muted">Balance</span>
            <span className="num font-semibold">$12.50</span>
          </li>
          <li className="flex items-center justify-between px-5 py-3">
            <span className="text-muted">Next payment</span>
            <span className="num font-semibold">$35.00 on Jan 2</span>
          </li>
        </ul>
        <div className="flex items-start gap-3 bg-warning-soft px-5 py-3.5 text-sm">
          <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
          <p>
            <span className="font-semibold">$22.50 short for your Jan 2 renewal.</span> <span className="text-muted">Auto-pay will cover it.</span>
          </p>
        </div>
      </div>
    </div>
  );
}

/** The home page. Plans come from the server (prerendered, revalidated hourly). */
export function Landing({ plans = PLANS }: { plans?: Plan[] }) {
  const PAID = plans.filter((p) => !p.trialDays);
  const state = useStore();
  const setAccount = useStore((s) => s.setAccount);
  const setFlow = useStore((s) => s.setFlow);
  const navigate = useNavigate();
  const started = flowStarted(state);
  const next = resumeStep(state);
  const nextTitle = FLOW_STEPS.find((s) => s.id === next)?.title ?? '';
  const live = useSourceStatus((s) => s.kind === 'api');

  const [exploring, setExploring] = useState<'hero' | 'list' | null>(null);
  const [exploreError, setExploreError] = useState<{ from: 'hero' | 'list'; message: string; to: string; api: boolean } | null>(null);

  const explore = async (to = '/account', from: 'hero' | 'list' = 'hero') => {
    if (state.account) return navigate(to);
    setExploring(from);
    setExploreError(null);
    const source = await getSource();
    const r = await source.explore();
    setExploring(null);
    if (!r.ok) {
      setExploreError({ from, message: r.error, to, api: source.kind === 'api' });
      return;
    }
    setAccount(r.value);
    setFlow({ ...initialFlow });
    navigate(to);
  };

  const errorNotice = (from: 'hero' | 'list') =>
    exploreError?.from === from && (
      <div className="mt-5 max-w-[34rem]">
        <Notice tone="bad" title="We couldn't open the demo account" role="alert">
          <p>{exploreError.message}</p>
          <span className="mt-1 flex flex-wrap gap-x-4">
            <button type="button" className="btn-quiet -ml-1" onClick={() => void explore(exploreError.to, from)}>
              <Icon name="refresh" className="h-4 w-4" />
              Try again
            </button>
            {exploreError.api && (
              <a href={sourceSwitchUrl('mock')} className="btn-quiet">
                Use the offline demo
              </a>
            )}
          </span>
        </Notice>
      </div>
    );

  return (
    <div>
      <section className="mx-auto max-w-6xl px-5 pb-16 pt-10 sm:px-6 sm:pt-16 lg:pb-24">
        {started && !state.account && (
          <div className="panel mb-10 flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:pl-5" role="status">
            <p>
              <span className="font-semibold">Welcome back.</span> <span className="text-muted">Your sign-up is saved. Next up: {nextTitle.toLowerCase()}.</span>
            </p>
            <Link to="/activate" className="btn-secondary btn-sm">
              Pick up where you left off
              <Icon name="arrowRight" className="h-4 w-4" />
            </Link>
          </div>
        )}
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
          <div>
            <p className="kicker">Nimbus Mobile prepaid</p>
            <PageTitle docTitle="Get started" className="mt-5 max-w-[14ch] !text-headline">
              Prepaid plans from $25. No contract, no credit check.
            </PageTitle>
            <p className="mt-6 max-w-[34rem] text-lg leading-7 text-muted">
              Start with a free 30-day eSIM trial, or pick a plan and bring your number. Most people are set up in about five minutes.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
              {state.account ? (
                <Link to="/account" className="btn-primary">
                  Go to my account
                  <Icon name="arrowRight" className="h-[18px] w-[18px]" />
                </Link>
              ) : (
                <Link to={started ? '/activate' : '/plans'} className="btn-primary">
                  {started ? 'Resume sign-up' : 'See plans'}
                  <Icon name="arrowRight" className="h-[18px] w-[18px]" />
                </Link>
              )}
              {!state.account && (
                <button type="button" className="btn-quiet" onClick={() => void explore()} disabled={!!exploring}>
                  {exploring === 'hero' && <Spinner />}
                  {exploring === 'hero' ? 'Opening the account…' : 'Explore an existing account'}
                </button>
              )}
            </div>
            {errorNotice('hero')}
            <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
              {['5G+ where available', 'eSIM in about a minute', 'Wi-Fi calling included'].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <Icon name="check" className="h-4 w-4 text-success" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <AccountPreview />
        </div>
      </section>

      <section aria-labelledby="plans-title" className="border-y border-line bg-surface">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-6 lg:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="plans-title" className="section-title">
                Four plans, one price each month
              </h2>
              <p className="mt-3 text-muted">Taxes extra. Every plan includes unlimited talk and text across the US.</p>
            </div>
            <Link to="/plans" className="btn-quiet">
              Compare plans
              <Icon name="arrowRight" className="h-4 w-4" />
            </Link>
          </div>
          <ul className="mt-10 grid gap-px border-y border-line-strong bg-line sm:grid-cols-2 lg:grid-cols-4">
            {PAID.map((p) => (
              <li key={p.id} className="relative flex flex-col bg-surface py-6 sm:px-5">
                {p.popular && <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] bg-brand" />}
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-[22px] font-bold tracking-[-0.025em]">{p.name}</h3>
                  {p.popular && <span className="text-sm font-semibold text-brand-text">Most picked</span>}
                </div>
                <p className="num mt-6 font-display text-[44px] font-bold leading-[1] tracking-[-0.045em]">{fmtAllowance(p.dataGb, 'GB')}</p>
                <p className="mt-2 text-sm text-muted">
                  {p.network} · {p.speed.replace('Up to ', 'up to ')}
                </p>
                <div className="mt-5 flex items-end justify-between border-t border-line pt-4">
                  <Amount value={p.price} per="/mo" size="sm" hideZeroCents />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="how-title" className="mx-auto max-w-6xl px-5 py-16 sm:px-6">
        <h2 id="how-title" className="section-title">
          How switching works
        </h2>
        <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-6">
          {STEPS.map((s, i) => (
            <li key={s.title} className="border-t border-line-strong pt-5">
              <p aria-hidden="true" className="num font-display text-[40px] font-bold leading-none tracking-[-0.04em] text-subtle">{String(i + 1).padStart(2, '0')}</p>
              <h3 className="mt-4 text-h3">{s.title}</h3>
              <p className="mt-1 max-w-[34ch] text-muted">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="demo-title" className="mx-auto max-w-6xl px-5 pb-16 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <div>
            <h2 id="demo-title" className="section-title">
              What you can try here
            </h2>
            <p className="mt-2 max-w-[34rem] text-muted">
              {live
                ? 'This is a portfolio demo backed by a live Nimbus API with made-up data. The demo controls let you trigger edge cases like an expired quote.'
                : 'This is a portfolio demo. Everything runs in your browser with made-up data, and the demo controls let you trigger edge cases like an expired quote.'}
            </p>
          </div>
          <ul className="panel divide-y divide-line p-0">
            {JOURNEYS.map((j) => {
              const inner = (
                <>
                  <span className="min-w-0">
                    <span className="block text-h3">{j.title}</span>
                    <span className="mt-0.5 block text-sm text-muted">{j.body}</span>
                  </span>
                  <Icon name="chevronRight" className="h-5 w-5 shrink-0 text-subtle transition-transform duration-fast group-hover:translate-x-0.5" />
                </>
              );
              const cls = 'group flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors duration-fast hover:bg-raised';
              return (
                <li key={j.title}>
                  {'to' in j ? (
                    <Link to={j.to} className={cls}>
                      {inner}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      className={`${cls} disabled:cursor-progress`}
                      disabled={!!exploring}
                      aria-busy={exploring === 'list' || undefined}
                      onClick={() => void explore(j.action === 'upgrade' ? '/account/upgrade' : '/account', 'list')}
                    >
                      {inner}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
          {errorNotice('list')}
        </div>
      </section>
    </div>
  );
}
