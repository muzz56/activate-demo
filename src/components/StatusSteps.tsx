import { Icon, Spinner } from './ui';

export interface StatusStep {
  label: string;
  detail?: string;
}

/** Vertical timeline: steps before `active` are done, `active` is in progress. */
export function StatusSteps({ steps, active, failed }: { steps: StatusStep[]; active: number; failed?: boolean }) {
  return (
    <ol className="space-y-0">
      {steps.map((step, i) => {
        const state = i < active ? 'done' : i === active ? (failed ? 'failed' : 'active') : 'todo';
        const allDone = active >= steps.length;
        return (
          <li key={step.label} className="relative flex gap-3 pb-5 last:pb-0">
            {i < steps.length - 1 && (
              <span aria-hidden="true" className={`absolute left-[15px] top-8 h-[calc(100%-2rem)] w-px ${i < active ? 'bg-success' : 'bg-line-strong'}`} />
            )}
            <span
              aria-hidden="true"
              className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${
                state === 'done' || (allDone && i === steps.length - 1)
                  ? 'border-success bg-success text-surface'
                  : state === 'active'
                    ? 'border-transparent bg-brand text-on-brand'
                    : state === 'failed'
                      ? 'border-danger bg-danger-soft text-danger'
                      : 'border-line-strong text-subtle'
              }`}
            >
              {state === 'done' ? (
                <Icon name="check" className="h-4 w-4" />
              ) : state === 'active' ? (
                <Spinner />
              ) : state === 'failed' ? (
                <Icon name="close" className="h-4 w-4" />
              ) : (
                <span className="num text-caption font-semibold">{i + 1}</span>
              )}
            </span>
            <div className="pt-1">
              <p className={`font-semibold ${state === 'todo' ? 'text-muted' : ''}`}>
                {step.label}
                <span className="sr-only">
                  {state === 'done' ? ' (done)' : state === 'active' ? ' (in progress)' : state === 'failed' ? ' (failed)' : ' (waiting)'}
                </span>
              </p>
              {step.detail && <p className="text-sm text-muted">{step.detail}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
