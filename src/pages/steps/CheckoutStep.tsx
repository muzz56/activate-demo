import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore, type Account } from '../../store/useStore';
import { StepLayout } from '../../components/StepLayout';
import { Icon, LiveRegion, Notice, Spinner } from '../../components/ui';
import { CardFields, tokenize, useCardForm } from '../../components/CardFields';
import { quote } from '../../lib/pricing';
import { money } from '../../lib/format';
import { randomId } from '../../lib/sim';

export function CheckoutStep() {
  const state = useStore();
  const completeOrder = useStore((s) => s.completeOrder);
  const navigate = useNavigate();
  const form = useCardForm();
  const [autopay, setAutopay] = useState(true);
  const [agree, setAgree] = useState(false);
  const [agreeError, setAgreeError] = useState(false);
  const [phase, setPhase] = useState<'idle' | 'working'>('idle');
  const [declined, setDeclined] = useState<string | null>(null);
  const q = quote(state);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setDeclined(null);
    const cardOk = form.validate();
    setAgreeError(!agree);
    if (!cardOk) return;
    if (!agree) {
      document.getElementById('agree')?.focus();
      return;
    }
    setPhase('working');
    const result = await tokenize(form.values);
    if (!result.ok) {
      setPhase('idle');
      setDeclined(result.error);
      return;
    }
    const now = new Date();
    const cycleStart = new Date(now.getTime() - 8 * 86400000).toISOString();
    const orderId = randomId('NM-', 8);
    const number = state.number.mode === 'port' && state.number.port ? state.number.port.number : state.number.newNumber;
    const account: Account = {
      number,
      holderName: result.payment.name,
      planId: state.planId!,
      pendingPlanId: null,
      autopay,
      cycleStart,
      // Seeded so the dashboard has something to show: this is demo data.
      usage: { dataGb: q.plan?.dataGb ? Math.round(q.plan.dataGb * 0.38 * 10) / 10 : 23.4, minutes: 142, texts: 388, intlMinutes: 0 },
      addOns: [],
      charges: [{ id: orderId, date: now.toISOString(), description: 'Activation order', amount: q.total }],
    };
    completeOrder({ payment: result.payment, orderId, account });
    navigate('/success');
  };

  return (
    <StepLayout step="checkout" title="Checkout" intro="Review and pay. This is test mode: only published test cards work, and no money moves.">
      <form onSubmit={submit} noValidate className="space-y-5">
        <div className="panel relative overflow-hidden p-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-11 top-5 rotate-45 bg-warm px-12 py-1 text-center font-mono text-[11px] font-bold uppercase tracking-widest text-bg shadow"
          >
            Test mode
          </div>
          <h2 className="flex items-center gap-2 pr-14 font-bold">
            <Icon name="lock" className="h-5 w-5 text-accent" />
            Payment
          </h2>
          <p className="mb-4 mt-1 max-w-md pr-12 text-sm text-muted sm:pr-0">
            Card details are checked in your browser and swapped for a fake token. Nothing is sent anywhere.
          </p>
          <CardFields form={form} />
        </div>

        <div className="panel space-y-4 p-5">
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-accent" checked={autopay} onChange={(e) => setAutopay(e.target.checked)} />
            <span>
              <span className="font-semibold">Turn on auto-pay</span>
              <span className="block text-muted">Renew each month with this card so service never pauses. Change it any time.</span>
            </span>
          </label>
          <div>
            <label className="flex items-start gap-3 text-sm">
              <input
                id="agree"
                type="checkbox"
                className="mt-0.5 h-5 w-5 shrink-0 accent-accent"
                checked={agree}
                aria-invalid={agreeError || undefined}
                aria-describedby={agreeError ? 'agree-error' : undefined}
                onChange={(e) => {
                  setAgree(e.target.checked);
                  if (e.target.checked) setAgreeError(false);
                }}
              />
              <span>I understand this is a demo with a fictional carrier and agree to the pretend service terms.</span>
            </label>
            {agreeError && (
              <p id="agree-error" className="error">
                <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
                Please tick this box to continue.
              </p>
            )}
          </div>
        </div>

        {declined && (
          <Notice tone="bad" title="Payment did not go through" role="alert">
            {declined}
          </Notice>
        )}

        <div className="flex flex-col-reverse gap-3 border-t border-line pt-6 xs:flex-row xs:items-center xs:justify-between">
          <p className="text-sm text-muted">
            Due today <span className="font-mono font-semibold text-ink">{money(q.total)}</span>
          </p>
          <button type="submit" className="btn-primary" disabled={phase === 'working'}>
            {phase === 'working' ? <Spinner /> : <Icon name="lock" className="h-4 w-4" />}
            {phase === 'working' ? 'Processing…' : `Pay ${money(q.total)} and activate`}
          </button>
        </div>
        <LiveRegion message={phase === 'working' ? 'Processing test payment' : ''} />
      </form>
    </StepLayout>
  );
}
