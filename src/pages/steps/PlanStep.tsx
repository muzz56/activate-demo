import { useNavigate } from 'react-router-dom';
import { useStore } from '../../store/useStore';
import { StepActions, StepLayout } from '../../components/StepLayout';
import { Icon } from '../../components/ui';
import { PlanCard } from '../../components/PlanCard';
import { PLANS } from '../../data/catalog';

export function PlanStep() {
  const planId = useStore((s) => s.planId);
  const setPlan = useStore((s) => s.setPlan);
  const navigate = useNavigate();
  return (
    <StepLayout step="plan" title="Pick your plan" intro="Prepaid, no contract, no credit check. Change or cancel any time from your account.">
      <fieldset>
        <legend className="sr-only">Plans</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {PLANS.map((p) => (
            <PlanCard key={p.id} name="plan" plan={p} checked={planId === p.id} onSelect={() => setPlan(p.id)} />
          ))}
        </div>
      </fieldset>
      <p className="mt-4 text-sm text-muted">After your high-speed data, you keep browsing at 512 kbps. Prices in USD, plus tax.</p>
      <StepActions>
        <button type="button" className="btn-primary" disabled={!planId} onClick={() => navigate('/activate/checkout')}>
          Continue to checkout
          <Icon name="arrowRight" className="h-4 w-4" />
        </button>
      </StepActions>
    </StepLayout>
  );
}
