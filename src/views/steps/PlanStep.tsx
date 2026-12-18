'use client';

import { useEffect, type MouseEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useNavigate } from '../../lib/router';
import { useStore } from '../../store/useStore';
import { StepLayout } from '../../components/StepLayout';
import { Amount, Icon } from '../../components/ui';
import { PLANS, type Plan } from '../../data/catalog';

/** The data allowance as a magazine-sized figure; "Unlimited" is set smaller so it fits its column. */
function DataFigure({ plan }: { plan: Plan }) {
  return (
    <p className="num flex h-[76px] items-end font-display font-bold leading-[0.85] tracking-[-0.05em]">
      {plan.dataGb === null ? (
        <span className="text-[44px]">Unlimited</span>
      ) : (
        <>
          <span className="text-[80px]">{plan.dataGb}</span>
          <span className="mb-1 ml-1.5 text-[26px] tracking-[-0.02em] text-muted">GB</span>
        </>
      )}
    </p>
  );
}

/** One column of the comparison. The whole column is what grows into the next step. */
function PlanColumn({ plan, action }: { plan: Plan; action: React.ReactNode }) {
  return (
    <article aria-label={`${plan.name} plan`} className="relative flex h-full flex-col bg-surface px-5 pb-6 pt-7 sm:px-6 lg:pb-8 lg:pt-9">
      {plan.popular && <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] bg-brand" />}
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-[24px] font-bold leading-7 tracking-[-0.025em]">{plan.name}</h2>
        {plan.popular && <span className="text-sm font-semibold text-brand-text">Most picked</span>}
      </div>
      <p className="mt-1 text-sm text-muted">{plan.tagline}</p>
      <div className="mt-8">
        <DataFigure plan={plan} />
        <p className="mt-3 text-sm text-muted">
          {plan.network} · {plan.speed.replace('Up to ', 'up to ')}
        </p>
      </div>
      <div className="mt-7 border-t border-line pt-5">
        <Amount value={plan.price} per="/mo" size="lg" hideZeroCents />
      </div>
      <ul className="mt-4 flex-1 divide-y divide-line text-sm">
        {plan.perks
          .filter((p) => !/data$/.test(p))
          .map((perk) => (
            <li key={perk} className="flex gap-2.5 py-2.5">
              <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-success" />
              <span>{perk}</span>
            </li>
          ))}
      </ul>
      <div className="mt-6">{action}</div>
    </article>
  );
}

/** Plan choice, the first activation step and the public plans page. Plans come from the server. */
export function PlanStep({ plans = PLANS }: { plans?: Plan[] }) {
  const planId = useStore((s) => s.flow.planId);
  const setFlow = useStore((s) => s.setFlow);
  const navigate = useNavigate();
  const router = useRouter();
  const trial = plans.find((p) => p.trialDays)!;
  const paid = plans.filter((p) => !p.trialDays);
  // One primary action: the plan already chosen, otherwise the most picked one.
  const primaryId = planId ?? paid.find((p) => p.popular)?.id;

  // The next step is ready before the click, so the plan can grow straight into it.
  useEffect(() => {
    router.prefetch('/activate/signin');
  }, [router]);

  const choose = (id: string, e: MouseEvent<HTMLElement>) => {
    // A new plan invalidates any saved quote.
    setFlow((f) => ({ planId: id, quote: f.planId === id ? f.quote : null, promoCode: f.planId === id ? f.promoCode : null, notice: null }));
    navigate('/activate/signin', { morphFrom: e.currentTarget.closest<HTMLElement>('[data-morph]') });
  };

  const cta = (id: string, name: string) => (
    <button type="button" className={`${primaryId === id ? 'btn-primary' : 'btn-secondary min-h-[52px] justify-between'} w-full`} onClick={(e) => choose(id, e)} aria-label={`Get the ${name} plan`}>
      {planId === id ? 'Continue with this plan' : `Choose ${name}`}
      <Icon name="arrowRight" className="h-[18px] w-[18px]" />
    </button>
  );

  const band = (
    <section aria-label="Compare plans" className="border-y border-line-strong bg-surface">
      <ul className="mx-auto grid max-w-6xl gap-px bg-line sm:grid-cols-2 xl:grid-cols-4 xl:border-x xl:border-line">
        {paid.map((p) => (
          <li key={p.id} data-morph className="bg-surface">
            <PlanColumn plan={p} action={cta(p.id, p.name)} />
          </li>
        ))}
      </ul>
    </section>
  );

  return (
    <StepLayout step="plan" title="Choose your plan" intro="Prepaid, so you pay at the start of each month. No contract and no credit check. Switch plans any time." aside={false} band={band}>
      <section aria-label={`${trial.name} plan`} data-morph className="grid gap-6 border-b border-line-strong pb-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
        <div>
          <p className="kicker">{trial.trialDays} days on us</p>
          <h2 className="mt-3 max-w-[22ch] font-display text-[28px] font-bold leading-8 tracking-[-0.03em] sm:text-[34px] sm:leading-[2.4rem]">Not sure yet? Try Nimbus free for 30 days.</h2>
          <p className="mt-3 max-w-[40rem] text-muted">
            3 GB of 4G LTE data, 200 minutes and 200 texts. Use an eSIM or a SIM you already have. No charge for 30 days, then pick any plan.
          </p>
        </div>
        <button
          type="button"
          className={`${primaryId === trial.id ? 'btn-primary' : 'btn-ghost min-h-[52px] justify-between gap-6'} shrink-0`}
          onClick={(e) => choose(trial.id, e)}
          aria-label={`Get the ${trial.name} plan`}
        >
          {planId === trial.id ? 'Continue with the trial' : 'Start free trial'}
          <Icon name="arrowRight" className="h-[18px] w-[18px]" />
        </button>
      </section>

      <p className="mt-6 text-sm text-muted">Once your data runs out you keep browsing at 512 kbps. Prices in USD, plus tax.</p>
    </StepLayout>
  );
}
