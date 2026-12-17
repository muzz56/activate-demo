'use client';

import { useNavigate } from '../../lib/router';
import { useStore } from '../../store/useStore';
import { StepLayout } from '../../components/StepLayout';
import { PlanOffer } from '../../components/PlanCard';
import { Icon } from '../../components/ui';
import { PLANS, type Plan } from '../../data/catalog';

/** Plan choice, the first activation step and the public plans page. Plans come from the server. */
export function PlanStep({ plans = PLANS }: { plans?: Plan[] }) {
  const planId = useStore((s) => s.flow.planId);
  const setFlow = useStore((s) => s.setFlow);
  const navigate = useNavigate();
  const trial = plans.find((p) => p.trialDays)!;
  const paid = plans.filter((p) => !p.trialDays);
  // One primary action: the plan already chosen, otherwise the most picked one.
  const primaryId = planId ?? paid.find((p) => p.popular)?.id;

  const choose = (id: string) => {
    // A new plan invalidates any saved quote.
    setFlow((f) => ({ planId: id, quote: f.planId === id ? f.quote : null, promoCode: f.planId === id ? f.promoCode : null, notice: null }));
    navigate('/activate/signin');
  };

  const cta = (id: string, name: string) => (
    <button type="button" className={`${primaryId === id ? 'btn-primary' : 'btn-secondary min-h-[52px]'} w-full`} onClick={() => choose(id)} aria-label={`Get the ${name} plan`}>
      {planId === id ? 'Continue with this plan' : `Choose ${name}`}
    </button>
  );

  return (
    <StepLayout step="plan" title="Choose your plan" intro="Prepaid, so you pay at the start of each month. No contract and no credit check. Switch plans any time." aside={false}>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {paid.map((p) => (
          <li key={p.id}>
            <PlanOffer plan={p} highlight={p.popular} action={cta(p.id, p.name)} />
          </li>
        ))}
      </ul>

      <section
        aria-label={`${trial.name} plan`}
        className={`mt-4 flex flex-col gap-5 rounded-lg border bg-surface p-5 shadow-1 md:flex-row md:items-center md:justify-between ${planId === trial.id ? 'border-selected' : 'border-line'}`}
      >
        <div className="flex gap-4">
          <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-md bg-success-soft text-success sm:flex">
            <Icon name="calendar" className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-h3">Not sure yet? Try Nimbus free for 30 days.</h2>
            <p className="mt-1 max-w-[40rem] text-sm text-muted">
              3 GB of 4G LTE data, 200 minutes and 200 texts. Use an eSIM or a SIM you already have. No charge for 30 days, then pick any plan.
            </p>
          </div>
        </div>
        <button
          type="button"
          className={`${primaryId === trial.id ? 'btn-primary' : 'btn-ghost min-h-[52px]'} shrink-0`}
          onClick={() => choose(trial.id)}
          aria-label={`Get the ${trial.name} plan`}
        >
          {planId === trial.id ? 'Continue with the trial' : 'Start free trial'}
        </button>
      </section>

      <p className="mt-6 text-sm text-muted">Once your data runs out you keep browsing at 512 kbps. Prices in USD, plus tax.</p>
    </StepLayout>
  );
}
