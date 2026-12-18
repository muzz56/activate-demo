'use client';

import type { ReactNode } from 'react';
import { Link } from '../lib/router';
import { canVisit, stepDone, useStore, visibleSteps, type State, type StepId } from '../store/useStore';
import { SIM_OPTIONS, deviceById, planById } from '../data/catalog';
import { money } from '../lib/format';
import { Stepper } from './Stepper';
import { PageTitle } from './PageTitle';
import { OrderSummary } from './OrderSummary';
import { Icon } from './ui';

const SIM_SHORT = { esim: 'eSIM', ship: 'SIM by mail', have: 'My own SIM' } as const;

/** The choice made at a step, for its summary chip on the progress rail. */
function stepSummary(state: State, id: StepId): string | null {
  const f = state.flow;
  switch (id) {
    case 'plan': {
      const p = planById(f.planId);
      return p ? `${p.name} · ${p.trialDays ? 'Free trial' : `${money(p.price).replace(/\.00$/, '')}/mo`}` : null;
    }
    case 'signin':
      return f.user?.email ?? null;
    case 'sim':
      return f.sim.option ? (SIM_SHORT[f.sim.option] ?? SIM_OPTIONS[f.sim.option].title) : null;
    case 'device':
      if (f.device.mode === 'buy') return deviceById(f.device.purchase?.deviceId)?.name ?? 'New phone';
      if (f.device.mode === 'byod') return f.device.imeiResult?.model ?? 'My phone';
      return 'Skipped';
    case 'address':
      return f.address ? `${f.address.city}, ${f.address.state}` : null;
    case 'payment':
      return 'Paid';
    default:
      return null;
  }
}

export function StepLayout({
  step,
  title,
  intro,
  children,
  aside = true,
  backTo,
  band,
}: {
  step: StepId;
  title: string;
  intro?: ReactNode;
  children: ReactNode;
  aside?: boolean;
  backTo?: { to: string; label: string } | null;
  /** Full-bleed content between the heading and the rest of the step, edge to edge. */
  band?: ReactNode;
}) {
  const state = useStore();
  const steps = visibleSteps(state);
  const idx = steps.findIndex((s) => s.id === step);
  const prev = idx > 0 ? steps[idx - 1] : null;
  const back = backTo === undefined ? (prev ? { to: `/activate/${prev.id}`, label: `Back to ${prev.back}` } : { to: '/', label: 'Back to start' }) : backTo;
  const items = steps.map((s) => ({
    id: s.id,
    label: s.label,
    title: s.title,
    done: stepDone(state, s.id),
    reachable: canVisit(state, s.id) && !state.flow.orderId,
    to: `/activate/${s.id}`,
    summary: stepSummary(state, s.id),
  }));
  const head = (
    <>
      <Stepper items={items} current={step} label="Activation progress" />
      <div className={`mt-8 grid gap-10 lg:mt-14 ${aside ? 'lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-16' : ''}`}>
        <section aria-labelledby="step-title" className="min-w-0 motion-safe:animate-enter">
          {back && (
            <Link to={back.to} className="back-link mb-4">
              <Icon name="arrowLeft" className="h-4 w-4" />
              {back.label}
            </Link>
          )}
          <div id="step-title">
            <PageTitle docTitle={title}>{title}</PageTitle>
          </div>
          {intro && <p className="mt-4 max-w-[36rem] text-[17px] leading-7 text-muted">{intro}</p>}
          {!band && <div className="mt-10">{children}</div>}
        </section>
        {aside && (
          <aside aria-label="Order summary" className="lg:sticky lg:top-8 lg:self-start">
            <OrderSummary />
          </aside>
        )}
      </div>
    </>
  );
  if (!band) return <div className="mx-auto max-w-6xl px-5 pb-12 pt-6 sm:px-6 sm:pt-8">{head}</div>;
  return (
    <div className="pb-12">
      <div className="mx-auto max-w-6xl px-5 pt-6 sm:px-6 sm:pt-8">{head}</div>
      <div className="mt-10 lg:mt-14">{band}</div>
      <div className="mx-auto mt-10 max-w-6xl px-5 sm:px-6">{children}</div>
    </div>
  );
}

export function StepActions({ children }: { children: ReactNode }) {
  return <div className="mt-10 flex flex-col-reverse gap-3 border-t border-line-strong pt-6 xs:flex-row xs:items-center xs:justify-end">{children}</div>;
}
