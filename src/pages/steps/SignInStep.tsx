import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../../store/useStore';
import { StepActions, StepLayout } from '../../components/StepLayout';
import { Field, Icon, LiveRegion, Notice, Spinner } from '../../components/ui';
import { DEMO_CUSTOMERS } from '../../data/catalog';
import { latency } from '../../lib/sim';

const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());

export function SignInStep() {
  const user = useStore((s) => s.flow.user);
  const setFlow = useStore((s) => s.setFlow);
  const navigate = useNavigate();
  const [mode, setMode] = useState<'create' | 'signin'>('create');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<{ email: string; name: string } | null>(null);
  const linkSent = pending?.email ?? null;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs: typeof errors = {};
    if (!emailOk(email)) errs.email = 'Enter an email address like you@example.com.';
    if (mode === 'create' && name.trim().length < 2) errs.name = 'Enter your full name.';
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.getElementById(errs.name ? 'su-name' : 'su-email')?.focus();
      return;
    }
    setBusy(true);
    await latency();
    setBusy(false);
    const key = email.trim().toLowerCase();
    const known = DEMO_CUSTOMERS[key];
    if (known?.hasLine) {
      navigate('/activate/already-active', { state: { email: key } });
      return;
    }
    if (mode === 'signin' && !known) {
      setErrors({ email: 'We could not find an account with that email. Create one instead.' });
      return;
    }
    if (mode === 'create' && known) {
      setErrors({ email: 'That email already has a Nimbus account. Sign in instead.' });
      return;
    }
    setFlow({ user: null });
    setPending({ email: key, name: known?.name ?? name.trim() });
  };

  const openLink = async () => {
    setBusy(true);
    await latency(400, 800);
    setBusy(false);
    if (pending) {
      setFlow({ user: pending });
      navigate('/activate/sim');
    }
  };

  if (user && !linkSent) {
    return (
      <StepLayout step="signin" title="You are signed in">
        <div className="panel p-5">
          <p>
            Signed in as <span className="font-semibold">{user.name}</span> ({user.email}).
          </p>
          <button type="button" className="btn-quiet -ml-2.5 mt-2" onClick={() => setFlow({ user: null })}>
            Use a different account
          </button>
        </div>
        <StepActions>
          <button type="button" className="btn-primary" onClick={() => navigate('/activate/sim')}>
            Continue to SIM choice
            <Icon name="arrowRight" className="h-4 w-4" />
          </button>
        </StepActions>
      </StepLayout>
    );
  }

  return (
    <StepLayout step="signin" title="Create your account" intro="We use your email to send receipts and sign you in to the app. Sign-in here is simulated: no email is sent.">
      {linkSent ? (
        <div className="panel p-5" role="status">
          <h2 className="font-bold">Check your inbox</h2>
          <p className="mt-1 text-sm text-muted">
            We sent a sign-in link to <span className="text-ink">{linkSent}</span>. In this demo, open it right here.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" className="btn-primary" onClick={openLink} disabled={busy}>
              {busy && <Spinner />}
              Open the sign-in link
            </button>
            <button type="button" className="btn-ghost" onClick={() => setPending(null)}>
              Use a different email
            </button>
          </div>
        </div>
      ) : (
        <form className="panel p-5" onSubmit={submit} noValidate>
          <div role="radiogroup" aria-label="Account type" className="inline-flex rounded-xl border border-line bg-bg/60 p-1">
            {(['create', 'signin'] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={mode === m}
                onClick={() => {
                  setMode(m);
                  setErrors({});
                }}
                className={`rounded-lg px-3.5 py-2 text-sm font-semibold ${mode === m ? 'bg-accent text-bg' : 'text-muted hover:text-ink'}`}
              >
                {m === 'create' ? 'New to Nimbus' : 'I have an account'}
              </button>
            ))}
          </div>
          <div className="mt-5 grid gap-4">
            {mode === 'create' && (
              <Field id="su-name" label="Full name" autoComplete="name" value={name} error={errors.name} onChange={(e) => setName(e.target.value)} />
            )}
            <Field
              id="su-email"
              label="Email"
              type="email"
              autoComplete="email"
              value={email}
              error={errors.email}
              onChange={(e) => setEmail(e.target.value)}
              hint={
                <span className="flex flex-wrap gap-x-3 gap-y-1">
                  <span>Try:</span>
                  <button type="button" className="font-semibold text-accent hover:underline" onClick={() => { setMode('create'); setName('Sam Rivera'); setEmail('sam@example.com'); setErrors({}); }}>
                    a new customer
                  </button>
                  <button type="button" className="font-semibold text-accent hover:underline" onClick={() => { setMode('signin'); setEmail('jo@nimbus.example'); setErrors({}); }}>
                    an account with no line
                  </button>
                  <button type="button" className="font-semibold text-accent hover:underline" onClick={() => { setMode('signin'); setEmail('alex@nimbus.example'); setErrors({}); }}>
                    someone with an active line
                  </button>
                </span>
              }
            />
          </div>
          <div className="mt-5">
            <button type="submit" className="btn-primary" disabled={busy}>
              {busy && <Spinner />}
              {mode === 'create' ? 'Create account' : 'Send me a sign-in link'}
            </button>
          </div>
          <LiveRegion message={busy ? 'Checking your account' : ''} />
        </form>
      )}
      <div className="mt-4">
        <Notice tone="info">No passwords here: Nimbus signs you in with an email link. Nothing is actually sent.</Notice>
      </div>
    </StepLayout>
  );
}
