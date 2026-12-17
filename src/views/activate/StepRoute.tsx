'use client';

import { useEffect } from 'react';
import { Navigate, useNavigate } from '../../lib/router';
import { PlanStep } from '../steps/PlanStep';
import { SignInStep } from '../steps/SignInStep';
import { SimStep } from '../steps/SimStep';
import { DeviceStep } from '../steps/DeviceStep';
import { AddressStep } from '../steps/AddressStep';
import { PaymentStep } from '../steps/PaymentStep';
import { DoneStep } from '../steps/DoneStep';
import { FLOW_STEPS, canVisit, resumeProblem, resumeStep, useHydrated, useStore, type StepId } from '../../store/useStore';
import { StepSkeleton } from '../../components/Skeletons';

const stepPages: Record<StepId, React.ComponentType> = {
  plan: PlanStep,
  signin: SignInStep,
  sim: SimStep,
  device: DeviceStep,
  address: AddressStep,
  payment: PaymentStep,
  done: DoneStep,
};

const AFTER_SIM: StepId[] = ['device', 'address', 'payment'];

/** Sends a returning visitor back to SIM choice when their saved quote no longer holds. */
function ResumeRedirect({ reason }: { reason: string }) {
  const setFlow = useStore((s) => s.setFlow);
  const navigate = useNavigate();
  useEffect(() => {
    setFlow((f) => {
      const unavailable = reason.startsWith('The SIM option');
      return { notice: reason, quote: null, sim: unavailable ? { option: null, iccid: '', checked: false } : f.sim };
    });
    navigate('/activate/sim', { replace: true });
  }, [reason, setFlow, navigate]);
  return null;
}

/** One activation step. Its guards need the saved progress, so they wait until it has loaded. */
export function StepRoute({ step }: { step: string }) {
  const hydrated = useHydrated();
  const state = useStore();
  if (!hydrated) return <StepSkeleton />;
  const id = step as StepId;
  if (!FLOW_STEPS.some((s) => s.id === id)) return <Navigate to={`/activate/${resumeStep(state)}`} />;
  if (state.account && id !== 'done') return <Navigate to={state.flow.orderId ? '/activate/done' : '/account'} />;
  if (id === 'done' && !state.flow.orderId) return <Navigate to={`/activate/${resumeStep(state)}`} />;
  const problem = AFTER_SIM.includes(id) ? resumeProblem(state) : null;
  if (problem) return <ResumeRedirect reason={problem} />;
  if (id !== 'done' && !canVisit(state, id)) return <Navigate to={`/activate/${resumeStep(state)}`} />;
  const Page = stepPages[id];
  return <Page key={id} />;
}

export function ResumeEntry() {
  const hydrated = useHydrated();
  const state = useStore();
  if (!hydrated) return <StepSkeleton />;
  if (state.account) return <Navigate to="/account" />;
  return <Navigate to={`/activate/${resumeStep(state)}`} />;
}
