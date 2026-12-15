import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { StepId } from '../store/useStore';
import { STEPS } from '../store/useStore';
import { Stepper } from './Stepper';
import { PageTitle } from './PageTitle';
import { OrderSummary } from './OrderSummary';
import { Icon } from './ui';

export function StepLayout({
  step,
  title,
  intro,
  children,
}: {
  step: StepId;
  title: string;
  intro?: ReactNode;
  children: ReactNode;
}) {
  const idx = STEPS.findIndex((s) => s.id === step);
  const prev = idx > 0 ? STEPS[idx - 1] : null;
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      <Stepper current={step} />
      <div className="mt-6 grid gap-6 lg:mt-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-8">
        <section aria-labelledby="step-title" className="min-w-0 motion-safe:animate-rise">
          {prev ? (
            <Link to={`/activate/${prev.id}`} className="btn-quiet -ml-2.5 mb-2">
              <Icon name="arrowLeft" className="h-4 w-4" />
              Back to {prev.back}
            </Link>
          ) : (
            <Link to="/" className="btn-quiet -ml-2.5 mb-2">
              <Icon name="arrowLeft" className="h-4 w-4" />
              Back to start
            </Link>
          )}
          <div id="step-title">
            <PageTitle docTitle={title}>{title}</PageTitle>
          </div>
          {intro && <p className="mt-2 max-w-2xl text-muted">{intro}</p>}
          <div className="mt-6">{children}</div>
        </section>
        <aside aria-label="Order summary" className="lg:sticky lg:top-6 lg:self-start">
          <OrderSummary />
        </aside>
      </div>
    </div>
  );
}

/** Primary continue button row used at the bottom of each step. */
export function StepActions({ children }: { children: ReactNode }) {
  return <div className="mt-8 flex flex-col-reverse gap-3 border-t border-line pt-6 xs:flex-row xs:items-center xs:justify-end">{children}</div>;
}
