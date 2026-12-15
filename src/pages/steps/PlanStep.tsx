import { useNavigate } from 'react-router-dom';
import { useStore } from '../../store/useStore';
import { StepLayout } from '../../components/StepLayout';
import { PlanOffer } from '../../components/PlanCard';
import { Icon } from '../../components/ui';
import { PLANS } from '../../data/catalog';

export function PlanStep() {
  const planId = useStore((s) => s.flow.planId);
  const setFlow = useStore((s) => s.setFlow);
  const navigate = useNavigate();

  const choose = (id: string) => {
    // A new plan invalidates any saved quote.
    setFlow((f) => ({ planId: id, quote: f.planId === id ? f.quote : null, promoCode: f.planId === id ? f.promoCode : null, notice: null }));
    navigate('/activate/signin');
  };

  return (
    <StepLayout step="plan" title="Choose your plan" intro="Prepaid, no contract, no credit check. Start free for 30 days, or pick a plan and switch any time." aside={false}>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {PLANS.map((p) => (
          <li key={p.id}>
            <PlanOffer
              plan={p}
              action={
                <button type="button" className={`${planId === p.id || p.popular ? 'btn-primary' : 'btn-ghost'} w-full`} onClick={() => choose(p.id)} aria-label={`Get the ${p.name} plan`}>
                  {planId === p.id ? 'Continue with this plan' : 'Get this plan'}
                  <Icon name="arrowRight" className="h-4 w-4" />
                </button>
              }
            />
          </li>
        ))}
      </ul>
      <p className="mt-5 text-sm text-muted">After your data runs out you keep browsing at 512 kbps. Prices in USD, plus tax.</p>
    </StepLayout>
  );
}
