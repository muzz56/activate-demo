import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../../store/useStore';
import { StepActions, StepLayout } from '../../components/StepLayout';
import { Field, Icon, LiveRegion, Notice, ProgressBar, Spinner } from '../../components/ui';
import { QrCode } from '../../components/QrCode';
import { digitsOnly, luhnValid, sampleIccid } from '../../lib/luhn';
import { latency, randomId } from '../../lib/sim';
import { groupDigits } from '../../lib/format';

export function validateIccid(raw: string): string | null {
  const d = digitsOnly(raw);
  if (!d) return 'Enter the 20-digit number printed on your SIM card.';
  if (d.length !== 20) return `SIM numbers are 20 digits. You entered ${d.length}.`;
  if (!d.startsWith('89')) return 'SIM numbers start with 89. Check the number on the card.';
  if (!luhnValid(d)) return 'That number does not pass the checksum. One digit is probably off.';
  return null;
}

export function SimStep() {
  const sim = useStore((s) => s.sim);
  const setSim = useStore((s) => s.setSim);
  const navigate = useNavigate();

  const choose = (type: 'esim' | 'physical') => {
    if (type === sim.type) return;
    setSim({ type, done: false, esimStatus: 'idle', iccid: '', activationCode: '' });
  };

  return (
    <StepLayout
      step="sim"
      title="SIM card or eSIM?"
      intro="An eSIM downloads straight to your phone in about a minute. A physical SIM is the classic card you pop in."
    >
      <fieldset>
        <legend className="sr-only">Choose a SIM type</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="choice">
            <input type="radio" name="simtype" className="sr-only" checked={sim.type === 'esim'} onChange={() => choose('esim')} />
            <span className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/15 text-accent">
                <Icon name="esim" className="h-6 w-6" />
              </span>
              <span>
                <span className="block font-bold">eSIM</span>
                <span className="block text-sm text-muted">Instant, nothing to wait for</span>
              </span>
            </span>
            <span className="absolute right-3 top-3 rounded-full bg-warm/15 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-warm">Fastest</span>
          </label>
          <label className="choice">
            <input type="radio" name="simtype" className="sr-only" checked={sim.type === 'physical'} onChange={() => choose('physical')} />
            <span className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky/15 text-sky">
                <Icon name="sim" className="h-6 w-6" />
              </span>
              <span>
                <span className="block font-bold">Physical SIM</span>
                <span className="block text-sm text-muted">I have a Nimbus SIM card</span>
              </span>
            </span>
          </label>
        </div>
      </fieldset>

      <div className="mt-6">
        {sim.type === 'esim' && <EsimPanel />}
        {sim.type === 'physical' && <PhysicalPanel />}
      </div>

      <StepActions>
        <button type="button" className="btn-primary" disabled={!sim.done} onClick={() => navigate('/activate/device')}>
          Continue to your phone
          <Icon name="arrowRight" className="h-4 w-4" />
        </button>
      </StepActions>
    </StepLayout>
  );
}

function EsimPanel() {
  const sim = useStore((s) => s.sim);
  const setSim = useStore((s) => s.setSim);
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState('');
  const timer = useRef<number>();

  // A download cut short by a reload starts over.
  useEffect(() => {
    if (sim.esimStatus === 'downloading') setSim({ esimStatus: 'idle' });
    return () => window.clearInterval(timer.current);
  }, []);

  const generate = async () => {
    setGenerating(true);
    await latency(700, 1200);
    setSim({ activationCode: `LPA:1$smdp.nimbus.example$${randomId('NMB-', 16)}` });
    setGenerating(false);
  };

  const install = () => {
    setSim({ esimStatus: 'downloading' });
    setProgress(0);
    setPhase('Connecting to profile server');
    let p = 0;
    timer.current = window.setInterval(() => {
      p = Math.min(100, p + 4 + Math.random() * 9);
      setProgress(p);
      setPhase(p < 25 ? 'Connecting to profile server' : p < 70 ? 'Downloading eSIM profile' : p < 100 ? 'Installing profile' : 'Done');
      if (p >= 100) {
        window.clearInterval(timer.current);
        setSim({ esimStatus: 'installed', done: true });
      }
    }, 220);
  };

  if (!sim.activationCode) {
    return (
      <div className="panel p-5">
        <h2 className="font-bold">Create your eSIM</h2>
        <p className="mt-1 text-sm text-muted">We will make a profile tied to your new line and show a QR code to install it.</p>
        <button type="button" className="btn-primary mt-4" onClick={generate} disabled={generating}>
          {generating ? <Spinner /> : <Icon name="esim" className="h-4 w-4" />}
          {generating ? 'Creating eSIM…' : 'Create my eSIM'}
        </button>
        <LiveRegion message={generating ? 'Creating your eSIM' : ''} />
      </div>
    );
  }

  return (
    <div className="panel grid gap-6 p-5 sm:grid-cols-[220px_minmax(0,1fr)] sm:items-start">
      <div className="mx-auto w-full max-w-[220px]">
        <QrCode value={sim.activationCode} label="QR code for your Nimbus eSIM profile" />
        <p className="mt-2 text-center text-xs text-muted">Scan with your phone camera</p>
      </div>
      <div className="min-w-0">
        <h2 className="font-bold">Install your eSIM</h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-muted">
          <li>Make sure you are on Wi-Fi.</li>
          <li>Scan the QR code, or tap install if you are on the phone you are activating.</li>
          <li>Keep this page open until the profile is installed.</li>
        </ol>
        <div className="mt-3">
          <p className="text-xs font-semibold text-muted">Manual activation code</p>
          <code className="mt-1 block break-all rounded-lg bg-bg px-3 py-2 font-mono text-xs text-sky">{sim.activationCode}</code>
        </div>

        <div className="mt-5" aria-live="polite">
          {sim.esimStatus === 'idle' && (
            <button type="button" className="btn-primary" onClick={install}>
              <Icon name="download" className="h-4 w-4" />
              Install on this phone
            </button>
          )}
          {sim.esimStatus === 'downloading' && (
            <div>
              <ProgressBar value={progress} label="eSIM download" />
              <p className="mt-2 text-sm text-muted">{phase}…</p>
            </div>
          )}
          {sim.esimStatus === 'installed' && (
            <div className="flex items-center gap-3 rounded-xl border border-ok/40 bg-ok/10 p-3.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ok text-bg motion-safe:animate-pop">
                <Icon name="check" className="h-6 w-6" />
              </span>
              <div>
                <p className="font-bold">Profile installed</p>
                <p className="text-sm text-muted">Your eSIM is on the phone. It switches on when you finish checkout.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function PhysicalPanel() {
  const sim = useStore((s) => s.sim);
  const setSim = useStore((s) => s.setSim);
  const [value, setValue] = useState(sim.iccid ? groupDigits(sim.iccid) : '');
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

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
    setSim({ iccid: digitsOnly(value), done: true });
  };

  return (
    <form className="panel p-5" onSubmit={submit} noValidate>
      <h2 className="font-bold">Enter your SIM number</h2>
      <p className="mt-1 text-sm text-muted">It is the 20-digit number printed on the card, starting with 89.</p>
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
            if (sim.done) setSim({ done: false });
            if (error) setError(null);
          }}
          hint={
            <button
              type="button"
              className="font-semibold text-accent underline-offset-4 hover:underline"
              onClick={() => {
                setValue(groupDigits(sampleIccid()));
                setError(null);
                setSim({ done: false });
              }}
            >
              Fill in a sample SIM number
            </button>
          }
        />
        <button type="submit" className="btn-ghost sm:mt-[26px]" disabled={checking}>
          {checking && <Spinner />}
          {checking ? 'Checking…' : 'Check SIM'}
        </button>
      </div>
      <LiveRegion message={checking ? 'Checking SIM number' : ''} />
      {sim.done && sim.iccid && (
        <div className="mt-4">
          <Notice tone="ok" title="SIM card ready" role="status">
            Ending in {sim.iccid.slice(-4)}. It will connect once you finish checkout.
          </Notice>
        </div>
      )}
    </form>
  );
}
