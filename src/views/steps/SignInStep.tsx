'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from '../../lib/router';
import { useStore } from '../../store/useStore';
import { StepActions, StepLayout } from '../../components/StepLayout';
import { Field, Icon, LiveRegion, Notice, Spinner } from '../../components/ui';
import { useSource } from '../../data/useSource';
import { digitsOnly } from '../../lib/luhn';

const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());

export function SignInStep() {
  const user = useStore((s) => s.flow.user);
  const setFlow = useStore((s) => s.setFlow);
  const navigate = useNavigate();
  const source = useSource();
  const [mode, setMode] = useState<'create' | 'signin'>('create');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const [sent, setSent] = useState<{ email: string; name: string; demoCode: string | null } | null>(null);
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);
  const codeRef = useRef<HTMLInputElement>(null);
  const shortcuts = source?.shortcuts();

  useEffect(() => {
    if (sent) codeRef.current?.focus();
  }, [sent]);

  const sendCode = async (e?: FormEvent) => {
    e?.preventDefault();
    if (!source) return;
    const errs: typeof errors = {};
    if (!emailOk(email)) errs.email = 'Enter an email address like you@example.com.';
    if (mode === 'create' && name.trim().length < 2) errs.name = 'Enter your full name.';
    setErrors(errs);
    setFailure(null);
    if (Object.keys(errs).length) {
      document.getElementById(errs.name ? 'su-name' : 'su-email')?.focus();
      return;
    }
    const key = email.trim().toLowerCase();
    setBusy(true);
    const r = await source.requestSignInCode(key, mode);
    setBusy(false);
    if (!r.ok) {
      // Account mix-ups belong to the email field; anything else is a service problem with a retry.
      if (r.code) setFailure(r.error);
      else {
        setErrors({ email: r.error });
        document.getElementById('su-email')?.focus();
      }
      return;
    }
    setFlow({ user: null });
    setCode('');
    setCodeError(null);
    setSent({ email: key, name: name.trim(), demoCode: r.value.demoCode });
  };

  const verify = async (e: FormEvent) => {
    e.preventDefault();
    if (!source || !sent) return;
    const digits = digitsOnly(code);
    if (digits.length !== 6) {
      setCodeError('Enter the 6-digit code.');
      codeRef.current?.focus();
      return;
    }
    setBusy(true);
    setFailure(null);
    const r = await source.verifySignInCode(sent.email, digits, sent.name || undefined);
    setBusy(false);
    if (!r.ok) {
      if (r.code === 'InvalidSignInCodeError' || !r.code) {
        setCodeError(r.error);
        codeRef.current?.focus();
      } else setFailure(r.error);
      return;
    }
    if (r.value.hasLine) {
      navigate('/activate/already-active', { state: { email: sent.email, name: r.value.user.name } });
      return;
    }
    setFlow({ user: r.value.user, source: source.kind });
    navigate('/activate/sim');
  };

  if (user && !sent) {
    return (
      <StepLayout step="signin" title="You're signed in">
        <div className="panel p-5 sm:p-6">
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

  const failureNotice = failure && (
    <div className="mt-5">
      <Notice tone="bad" title="We couldn't sign you in" role="alert">
        <p>{failure}</p>
        <button type="button" className="btn-quiet -ml-1 mt-1" onClick={() => (sent ? setFailure(null) : void sendCode())}>
          <Icon name="refresh" className="h-4 w-4" />
          Try again
        </button>
      </Notice>
    </div>
  );

  return (
    <StepLayout step="signin" title={sent ? 'Check your email' : 'Create your account'} intro={sent ? undefined : 'No passwords. We email you a 6-digit code to sign in, here and in the app.'}>
      {sent ? (
        <form className="panel p-5 sm:p-6" onSubmit={verify} noValidate>
          <span className="flex h-11 w-11 items-center justify-center rounded-md bg-brand-soft text-brand-text">
            <Icon name="mail" className="h-5 w-5" />
          </span>
          <p className="mt-4 text-muted">
            We sent a code to <span className="font-medium text-ink">{sent.email}</span>. It expires in 10 minutes.
          </p>
          {sent.demoCode && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-dashed border-line-strong px-4 py-3" role="status">
              <span className="text-sm text-muted">
                Demo code, shown here instead of emailed: <span className="num ml-1 text-h3 font-semibold tracking-[0.12em] text-ink">{sent.demoCode}</span>
              </span>
              <button
                type="button"
                className="chip"
                onClick={() => {
                  setCode(sent.demoCode ?? '');
                  setCodeError(null);
                  codeRef.current?.focus();
                }}
              >
                Fill it in
              </button>
            </div>
          )}
          <Field
            ref={codeRef}
            id="su-code"
            label="6-digit code"
            className="mt-5 max-w-[14rem]"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={7}
            value={code}
            error={codeError}
            onChange={(e) => {
              setCode(e.target.value.replace(/[^\d ]/g, ''));
              setCodeError(null);
            }}
          />
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
            <button type="submit" className="btn-primary" disabled={busy}>
              {busy && <Spinner />}
              {busy ? 'Signing in…' : 'Sign in'}
            </button>
            <button type="button" className="btn-quiet" onClick={() => setSent(null)}>
              Use a different email
            </button>
          </div>
          {failureNotice}
          <LiveRegion message={busy ? 'Checking your code' : ''} />
        </form>
      ) : (
        <form className="panel p-5 sm:p-6" onSubmit={sendCode} noValidate>
          <div role="radiogroup" aria-label="Account type" className="seg">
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
                className="seg-item"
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
                // Rendered before the data source loads, so the form doesn't jump when it arrives.
                <span className="flex flex-wrap items-center gap-x-2 gap-y-3">
                  <span>Demo shortcuts:</span>
                  <button type="button" className="chip" disabled={!shortcuts} onClick={() => { if (!shortcuts) return; setMode('create'); setName(shortcuts.newCustomer.name); setEmail(shortcuts.newCustomer.email); setErrors({}); }}>
                    a new customer
                  </button>
                  <button type="button" className="chip" disabled={!shortcuts} onClick={() => { if (!shortcuts) return; setMode('signin'); setEmail(shortcuts.noLine); setErrors({}); }}>
                    an account with no line
                  </button>
                  <button type="button" className="chip" disabled={!shortcuts} onClick={() => { if (!shortcuts) return; setMode('signin'); setEmail(shortcuts.withLine); setErrors({}); }}>
                    someone with an active line
                  </button>
                </span>
              }
            />
          </div>
          <div className="mt-6">
            <button type="submit" className="btn-primary w-full xs:w-auto" disabled={busy || !source}>
              {(busy || !source) && <Spinner />}
              {!source ? 'Connecting…' : 'Email me a code'}
            </button>
          </div>
          {failureNotice}
          <LiveRegion message={busy ? 'Sending your code' : ''} />
        </form>
      )}
    </StepLayout>
  );
}
