import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../../store/useStore';
import { StepLayout } from '../../components/StepLayout';
import { OrderSummary } from '../../components/OrderSummary';
import { Field, Icon, LiveRegion, Notice, Spinner } from '../../components/ui';
import { CardFields, tokenize, useCardForm } from '../../components/CardFields';
import { checkPromo, quote } from '../../lib/pricing';
import { money } from '../../lib/format';
import { latency, randomId } from '../../lib/sim';
import { deviceById } from '../../data/catalog';
import { seedNewAccount } from '../../store/seed';

export function PaymentStep() {
  const flow = useStore((s) => s.flow);
  const setFlow = useStore((s) => s.setFlow);
  const navigate = useNavigate();
  const form = useCardForm();
  const [autopay, setAutopay] = useState(true);
  const [agree, setAgree] = useState(false);
  const [agreeError, setAgreeError] = useState(false);
  const [working, setWorking] = useState(false);
  const [declined, setDeclined] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);
  const [applying, setApplying] = useState(false);
  const q = quote(flow);
  const free = q.total === 0;

  const applyCode = async (e: FormEvent) => {
    e.preventDefault();
    setApplying(true);
    await latency(400, 800);
    setApplying(false);
    const r = checkPromo(code, flow);
    if (!r.ok) {
      setCodeError(r.error);
      return;
    }
    setCodeError(null);
    setFlow({ promoCode: code.trim().toUpperCase() });
    setCode('');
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
    const result = await tokenize(form.values);
    if (!result.ok) {
      setWorking(false);
      setDeclined(result.error);
      return;
    }
    const orderId = randomId('NM-', 8);
    const p = flow.device.mode === 'buy' ? flow.device.purchase : null;
    const bought = p ? deviceById(p.deviceId) : null;
    const deviceName = bought ? bought.name : flow.device.imeiResult?.compatible ? flow.device.imeiResult.model : 'Your current phone';
    const account = seedNewAccount({
      email: flow.user!.email,
      name: flow.user!.name,
      planId: flow.planId!,
      card: result.payment,
      autopay,
      orderTotal: q.total,
      orderId,
      voucher: q.voucher,
      deviceName,
      deviceMonthly: p?.financing ? q.monthly - (q.plan?.trialDays ? 0 : q.plan?.price ?? 0) : 0,
    });
    if (flow.address) account.address = flow.address;
    // One update, so no screen ever sees an account without its order.
    useStore.setState((s) => ({
      account,
      flow: { ...s.flow, orderId, esim: { status: 'idle', activationCode: `LPA:1$smdp.nimbus.example$${randomId('NMB-', 16)}` } },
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
                <button type="button" className="btn-quiet" onClick={() => setFlow({ promoCode: null })}>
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
                <button type="submit" className="btn-secondary sm:mt-[26px]" disabled={applying || !code.trim()}>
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
                {free ? 'Nothing is charged today. We keep the card on file for when your trial ends or you add extras.' : 'Card details are checked in your browser and swapped for a fake token. Nothing is sent anywhere.'}
              </p>
              <CardFields form={form} />
            </div>

            <div className="panel space-y-5 p-5 sm:p-6">
              <label className="flex cursor-pointer items-start gap-3 text-sm">
                <input type="checkbox" className="check mt-0.5" checked={autopay} onChange={(e) => setAutopay(e.target.checked)} />
                <span>
                  <span className="font-semibold">Turn on auto-pay</span>
                  <span className="block text-muted">Renew each month with this card so service never pauses.</span>
                </span>
              </label>
              <div>
                <label className="flex cursor-pointer items-start gap-3 text-sm">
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
              <Notice tone="bad" title="That payment didn't go through" role="alert">
                {declined}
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
