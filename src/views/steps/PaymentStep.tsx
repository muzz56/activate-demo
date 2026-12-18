'use client';

import { useState, type FormEvent } from 'react';
import { useNavigate } from '../../lib/router';
import { useStore } from '../../store/useStore';
import { StepLayout } from '../../components/StepLayout';
import { OrderSummary } from '../../components/OrderSummary';
import { Field, Icon, LiveRegion, Notice, Spinner } from '../../components/ui';
import { CardFields, useCardForm } from '../../components/CardFields';
import { quote } from '../../lib/pricing';
import { money } from '../../lib/format';
import { getSource, useSourceStatus } from '../../data';

const newKey = () => (typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);

export function PaymentStep() {
  const flow = useStore((s) => s.flow);
  const setFlow = useStore((s) => s.setFlow);
  const navigate = useNavigate();
  const form = useCardForm();
  const live = useSourceStatus((st) => st.kind === 'api');
  const [autopay, setAutopay] = useState(true);
  const [agree, setAgree] = useState(false);
  const [agreeError, setAgreeError] = useState(false);
  const [working, setWorking] = useState(false);
  const [declined, setDeclined] = useState<{ title: string; message: string } | null>(null);
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);
  const [applying, setApplying] = useState(false);
  const q = quote(flow);
  const free = q.total === 0;

  const applyCode = async (e: FormEvent) => {
    e.preventDefault();
    setApplying(true);
    const r = await (await getSource()).applyPromo(flow, code);
    setApplying(false);
    if (!r.ok) {
      setCodeError(r.error);
      return;
    }
    setCodeError(null);
    setFlow((f) => ({ promoCode: r.value.code, quote: r.value.quote ?? f.quote }));
    setCode('');
  };

  const removeCode = async () => {
    const r = await (await getSource()).removePromo(flow);
    if (!r.ok) {
      setCodeError(r.error);
      return;
    }
    setFlow((f) => ({ promoCode: null, quote: r.value ?? f.quote }));
  };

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
    setWorking(true);
    // One key per checkout attempt: a retry after a lost response never charges twice.
    const idempotencyKey = flow.submitKey ?? newKey();
    if (!flow.submitKey) setFlow({ submitKey: idempotencyKey });
    const result = await (await getSource()).submitActivation({ flow: { ...flow, submitKey: idempotencyKey }, card: form.values, autopay, idempotencyKey });
    setWorking(false);
    if (!result.ok) {
      if (result.code === 'QuoteExpiredError') {
        setFlow({ quote: null, submitKey: null, notice: 'Your quote expired before payment went through, so prices may have changed. Nothing was charged. Choose your SIM again to carry on.' });
        navigate('/activate/sim');
        return;
      }
      // A decline charged nothing, so the next card is a new attempt with a new key.
      if (result.code === 'PaymentDeclinedError') setFlow({ submitKey: null });
      setDeclined(
        result.code === 'PaymentDeclinedError'
          ? { title: "That payment didn't go through", message: result.error }
          : { title: "We couldn't place your order", message: `${result.error} Nothing was charged twice. Use the button again to retry.` },
      );
      return;
    }
    const { account, order } = result.value;
    // One update, so no screen ever sees an account without its order.
    useStore.setState((s) => ({
      account,
      flow: { ...s.flow, orderId: order.number, order, submitKey: null, esim: { status: 'idle', activationCode: order.esim?.activationCode ?? '' } },
    }));
    navigate('/activate/done');
  };

  return (
    <StepLayout step="payment" title="Review and pay" intro="Test mode: only published test cards work, and no money moves." aside={false}>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-12">
        <div className="order-2 space-y-5 lg:order-1">
          <form onSubmit={applyCode} className="panel p-5 sm:p-6" noValidate>
            <h2 className="text-h3">Promo or voucher code</h2>
            {flow.promoCode ? (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-md bg-success-soft py-2 pl-4 pr-2" role="status">
                <span className="text-sm">
                  <span className="num font-semibold">{flow.promoCode}</span> applied: {q.promo?.label}
                </span>
                <button type="button" className="btn-quiet" onClick={() => void removeCode()}>
                  Remove
                </button>
              </div>
            ) : (
              <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-start">
                <Field
                  label="Code"
                  className="flex-1"
                  autoComplete="off"
                  value={code}
                  error={codeError}
                  hint="Try WELCOME10, HALFOFF, FREESIM or VOUCHER25."
                  onChange={(e) => {
                    setCode(e.target.value.toUpperCase());
                    setCodeError(null);
                  }}
                />
                <button type="submit" className="btn-secondary sm:min-h-[56px]" disabled={applying || !code.trim()}>
                  {applying && <Spinner />}
                  Apply
                </button>
              </div>
            )}
          </form>

          <form onSubmit={submit} noValidate className="space-y-5">
            <div className="panel p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 text-h3">
                  <Icon name="lock" className="h-[18px] w-[18px] text-muted" />
                  {free ? 'Add a card' : 'Pay by card'}
                </h2>
                <span className="badge bg-warning-soft font-semibold text-warning">Test cards only</span>
              </div>
              <p className="mb-5 mt-1 max-w-[34rem] text-sm text-muted">
                {free ? 'Nothing is charged today. We keep the card on file for when your trial ends or you add extras. ' : ''}
                {live
                  ? 'Your card goes straight to the test processor, which swaps it for a token. Only the token reaches Nimbus.'
                  : free
                    ? ''
                    : 'Card details are checked in your browser and swapped for a fake token. Nothing is sent anywhere.'}
              </p>
              <CardFields form={form} />
            </div>

            <div className="panel space-y-5 p-5 sm:p-6">
              <label className="relative isolate flex cursor-pointer items-start gap-3 text-sm after:absolute after:inset-x-0 after:-inset-y-1 after:-z-10 after:content-['']">
                <input type="checkbox" className="check mt-0.5" checked={autopay} onChange={(e) => setAutopay(e.target.checked)} />
                <span>
                  <span className="font-semibold">Turn on auto-pay</span>
                  <span className="block text-muted">Renew each month with this card so service never pauses.</span>
                </span>
              </label>
              <div>
                <label className="relative isolate flex cursor-pointer items-start gap-3 text-sm after:absolute after:inset-x-0 after:-inset-y-3 after:-z-10 after:content-['']">
                  <input
                    id="agree"
                    type="checkbox"
                    className="check mt-0.5"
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
                    Tick this box to continue.
                  </p>
                )}
              </div>
            </div>

            {declined && (
              <Notice tone="bad" title={declined.title} role="alert">
                {declined.message}
              </Notice>
            )}

            <div className="flex flex-col-reverse gap-3 border-t border-line pt-6 xs:flex-row xs:items-center xs:justify-between">
              <p className="text-sm text-muted">
                Due today <span className="num font-semibold text-ink">{money(q.total)}</span>, including tax
              </p>
              <button type="submit" className="btn-primary" disabled={working}>
                {working ? <Spinner /> : <Icon name="lock" className="h-4 w-4" />}
                {working ? 'Processing…' : free ? 'Register card and activate' : `Pay ${money(q.total)} and activate`}
              </button>
            </div>
            <LiveRegion message={working ? 'Processing test payment' : ''} />
          </form>
        </div>
        <div role="region" aria-label="Order summary" className="order-1 lg:order-2 lg:sticky lg:top-8 lg:self-start">
          <OrderSummary />
        </div>
      </div>
    </StepLayout>
  );
}
