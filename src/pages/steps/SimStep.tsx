import { useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { QUOTE_TTL_MS, simBlocker, simValid, useStore } from '../../store/useStore';
import { StepActions, StepLayout } from '../../components/StepLayout';
import { Field, Icon, LiveRegion, Notice, Spinner, type IconName } from '../../components/ui';
import { SIM_OPTIONS, type SimOption } from '../../data/catalog';
import { digitsOnly, luhnValid, sampleIccid } from '../../lib/luhn';
import { latency, randomId } from '../../lib/sim';
import { groupDigits, money } from '../../lib/format';

export function validateIccid(raw: string): string | null {
  const d = digitsOnly(raw);
  if (!d) return 'Enter the 20-digit number printed on your SIM card.';
  if (d.length !== 20) return `SIM numbers are 20 digits. You entered ${d.length}.`;
  if (!d.startsWith('89')) return 'SIM numbers start with 89. Check the number on the card.';
  if (!luhnValid(d)) return 'That number does not pass the checksum. One digit is probably off.';
  return null;
}

const ICONS: Record<SimOption, IconName> = { esim: 'esim', ship: 'truck', have: 'simCard' };

export function SimStep() {
  const state = useStore();
  const { flow, dev } = state;
  const setFlow = useStore((s) => s.setFlow);
  const navigate = useNavigate();

  const freshQuote = (option: SimOption) => {
    const now = Date.now();
    return { id: randomId('Q-', 8), planId: flow.planId!, simOption: option, createdAt: now, expiresAt: now + QUOTE_TTL_MS };
  };

  const choose = (option: SimOption) => {
    setFlow((f) => ({
      sim: { option, iccid: option === f.sim.option ? f.sim.iccid : '', checked: option === f.sim.option ? f.sim.checked : false },
      quote: freshQuote(option),
      address: option === 'ship' ? f.address : null,
      notice: null,
    }));
  };

  const options: SimOption[] = ['esim', 'ship', 'have'];
  const opt = flow.sim.option;
  const ready = !!opt && !simBlocker(opt, flow.planId, dev) && (opt !== 'have' || flow.sim.checked);

  const next = () => {
    // Re-confirming after an expired quote issues a fresh one.
    if (!simValid(state) && opt) setFlow({ quote: freshQuote(opt), notice: null });
    navigate('/activate/device');
  };

  return (
    <StepLayout step="sim" title="How do you want your SIM?" intro="An eSIM is ready in about a minute. We can also mail you a SIM card, or you can use one you already have.">
      {flow.notice && (
        <div className="mb-5">
          <Notice tone="warm" title="Choose your SIM again" role="alert">
            {flow.notice}
          </Notice>
        </div>
      )}
      <fieldset>
        <legend className="sr-only">SIM options</legend>
        <div className="grid gap-3">
          {options.map((o) => {
            const blocker = simBlocker(o, flow.planId, dev);
            const meta = SIM_OPTIONS[o];
            return (
              <label key={o} className={`choice ${blocker ? 'cursor-not-allowed border-dashed bg-transparent hover:border-line' : ''}`}>
                <input
                  type="radio"
                  name="simoption"
                  className="sr-only"
                  checked={flow.sim.option === o && !blocker}
                  disabled={!!blocker}
                  onChange={() => choose(o)}
                  aria-describedby={blocker ? `sim-${o}-why` : undefined}
                />
                <span className="flex items-start gap-4">
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-md ${blocker ? 'bg-raised text-subtle' : 'bg-raised text-ink'}`}>
                    <Icon name={ICONS[o]} className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className={`text-h3 ${blocker ? 'text-muted' : ''}`}>{meta.title}</span>
                      {o === 'esim' && !blocker && (
                        <span className="badge bg-success-soft font-semibold text-success">Ready in a minute</span>
                      )}
                      {blocker && <span className="badge bg-raised font-semibold text-muted">Unavailable</span>}
                    </span>
                    <span className="block text-sm text-muted">{meta.subtitle}</span>
                    {blocker && (
                      <span id={`sim-${o}-why`} className="mt-2 flex items-start gap-1.5 text-sm text-ink">
                        <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
                        {blocker}
                      </span>
                    )}
                  </span>
                  <span className="flex shrink-0 items-center gap-3">
                    <span className={`num text-sm font-semibold ${blocker ? 'text-subtle' : ''}`}>{meta.price ? money(meta.price) : 'Free'}</span>
                    {!blocker && <span className="radio-dot" aria-hidden="true" />}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {flow.sim.option === 'have' && <HaveSimPanel />}
      {flow.sim.option === 'esim' && ready && (
        <p className="mt-4 text-sm text-muted">You'll install the eSIM on the last step, right after payment.</p>
      )}
      {flow.quote && simValid(state) && (
        <p className="mt-2 text-caption text-subtle">
          Quote {flow.quote.id} is saved for 30 minutes, so you can leave and come back.
        </p>
      )}

      <StepActions>
        <button type="button" className="btn-primary" disabled={!ready} onClick={next}>
          Continue
          <Icon name="arrowRight" className="h-4 w-4" />
        </button>
      </StepActions>
    </StepLayout>
  );
}

function HaveSimPanel() {
  const sim = useStore((s) => s.flow.sim);
  const setFlow = useStore((s) => s.setFlow);
  const [value, setValue] = useState(sim.iccid ? groupDigits(sim.iccid) : '');
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const setSim = (patch: Partial<typeof sim>) => setFlow((f) => ({ sim: { ...f.sim, ...patch } }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const problem = validateIccid(value);
    setError(problem);
    if (problem) {
      inputRef.current?.focus();
      return;
    }
    setChecking(true);
    await latency();
    setChecking(false);
    setSim({ iccid: digitsOnly(value), checked: true });
  };

  return (
    <form className="panel mt-5 p-5 sm:p-6" onSubmit={submit} noValidate>
      <h2 className="text-h3">Link your SIM card</h2>
      <p className="mt-1 text-sm text-muted">It's the 20-digit number printed on the card, starting with 89.</p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start">
        <Field
          ref={inputRef}
          label="SIM card number"
          inputMode="numeric"
          autoComplete="off"
          placeholder="8914 9000 0000 0000 0000"
          className="flex-1"
          value={value}
          error={error}
          onChange={(e) => {
            setValue(groupDigits(digitsOnly(e.target.value).slice(0, 20)));
            if (sim.checked) setSim({ checked: false });
            if (error) setError(null);
          }}
          hint={
            <button
              type="button"
              className="link text-sm"
              onClick={() => {
                setValue(groupDigits(sampleIccid()));
                setError(null);
                setSim({ checked: false });
              }}
            >
              Fill in a sample SIM number
            </button>
          }
        />
        <button type="submit" className="btn-secondary sm:mt-[26px]" disabled={checking}>
          {checking && <Spinner />}
          {checking ? 'Checking…' : 'Link SIM'}
        </button>
      </div>
      <LiveRegion message={checking ? 'Checking SIM number' : ''} />
      {sim.checked && sim.iccid && (
        <div className="mt-4">
          <Notice tone="ok" title="SIM card linked" role="status">
            Ending in {sim.iccid.slice(-4)}. It connects once you finish.
          </Notice>
        </div>
      )}
    </form>
  );
}
