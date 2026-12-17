'use client';

import type { ReactNode } from 'react';
import { Link } from '../lib/router';
import { canVisit, stepDone, useStore, visibleSteps, type StepId } from '../store/useStore';
import { Stepper } from './Stepper';
import { PageTitle } from './PageTitle';
import { OrderSummary } from './OrderSummary';
import { Icon } from './ui';

export function StepLayout({
  step,
  title,
  intro,
  children,
  aside = true,
  backTo,
}: {
  step: StepId;
  title: string;
  intro?: ReactNode;
  children: ReactNode;
  aside?: boolean;
  backTo?: { to: string; label: string } | null;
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
  }));
  return (
    <div className="mx-auto max-w-6xl px-5 pb-12 pt-6 sm:px-6 sm:pt-8">
      <Stepper items={items} current={step} label="Activation progress" />
      <div className={`mt-6 grid gap-8 lg:mt-10 ${aside ? 'lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-12' : ''}`}>
        <section aria-labelledby="step-title" className="min-w-0 motion-safe:animate-enter">
          {back && (
            <Link to={back.to} className="-ml-1 mb-3 inline-flex min-h-[44px] items-center gap-1.5 rounded-xs px-1 text-sm font-semibold text-muted transition-colors duration-fast hover:text-ink">
              <Icon name="arrowLeft" className="h-4 w-4" />
              {back.label}
            </Link>
          )}
          <div id="step-title">
            <PageTitle docTitle={title}>{title}</PageTitle>
          </div>
          {intro && <p className="mt-2 max-w-[34rem] text-muted">{intro}</p>}
          <div className="mt-8">{children}</div>
        </section>
        {aside && (
          <aside aria-label="Order summary" className="lg:sticky lg:top-8 lg:self-start">
            <OrderSummary />
          </aside>
        )}
      </div>
    </div>
  );
}

export function StepActions({ children }: { children: ReactNode }) {
  return <div className="mt-8 flex flex-col-reverse gap-3 border-t border-line pt-6 xs:flex-row xs:items-center xs:justify-end">{children}</div>;
}
