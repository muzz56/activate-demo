'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from '../lib/router';
import { initialFlow, useStore } from '../store/useStore';
import { PageTitle } from '../components/PageTitle';
import { Field, Icon, LiveRegion, Notice, Spinner } from '../components/ui';
import { useSource } from '../data/useSource';
import { digitsOnly } from '../lib/luhn';

const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());

/** Only same-site paths, so the next parameter can't send anyone elsewhere. */
export const safeNext = (next: string | undefined) => (next && next.startsWith('/') && !next.startsWith('//') && !next.startsWith('/\\') ? next : '/account');

/**
 * Sign-in for customers with an account. The code is checked by a server action, which sets
 * the session as httpOnly cookies; the browser never sees a token.
 */
export function SignInPage({ notice, next }: { notice?: string; next?: string }) {
  const navigate = useNavigate();
  const source = useSource();
  const setAccount = useStore((s) => s.setAccount);
  const setFlow = useStore((s) => s.setFlow);
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [sent, setSent] = useState<{ email: string; demoCode: string | null } | null>(null);
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const [noLine, setNoLine] = useState<string | null>(null);
  const codeRef = useRef<HTMLInputElement>(null);
  const shortcuts = source?.shortcuts();
  const target = safeNext(next);

  useEffect(() => {
    if (sent) codeRef.current?.focus();
  }, [sent]);

  const sendCode = async (e?: FormEvent) => {
    e?.preventDefault();
    if (!source) return;
    if (!emailOk(email)) {
      setEmailError('Enter an email address like you@example.com.');
      document.getElementById('si-email')?.focus();
      return;
    }
    const key = email.trim().toLowerCase();
    setBusy(true);
    setFailure(null);
    const r = await source.requestSignInCode(key, 'signin');
    setBusy(false);
    if (!r.ok) {
      if (r.code) setFailure(r.error);
      else {
        setEmailError(r.error);
        document.getElementById('si-email')?.focus();
      }
      return;
    }
    setCode('');
    setCodeError(null);
    setSent({ email: key, demoCode: r.value.demoCode });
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
    const r = await source.verifySignInCode(sent.email, digits);
    if (!r.ok) {
      setBusy(false);
      if (r.code === 'InvalidSignInCodeError' || !r.code) {
        setCodeError(r.error);
        codeRef.current?.focus();
      } else setFailure(r.error);
      return;
    }
    if (!r.value.hasLine) {
      setBusy(false);
      // Signed in, but nothing to manage yet: carry the sign-in into activation.
      setFlow({ user: r.value.user, source: source.kind });
      setNoLine(r.value.user.name);
      return;
    }
    const acct = await source.loadAccount({ email: sent.email, name: r.value.user.name });
    setBusy(false);
    if (!acct.ok) {
      setFailure(acct.error);
      return;
    }
    setAccount(acct.value);
    setFlow({ ...initialFlow });
    navigate(target, { replace: true });
  };

  return (
    <div className="mx-auto max-w-xl px-5 py-10 sm:py-16">
      {notice && (
        <div className="mb-6">
          <Notice tone={notice === 'required' ? 'info' : 'warm'} title={notice === 'expired' ? 'Your demo session ended' : notice === 'ended' ? 'You were signed out' : 'Sign in to carry on'} role="status">
            <p>
              {notice === 'expired'
                ? 'Demo accounts reset an hour after you last use them. Sign in again for a fresh copy.'
                : notice === 'ended'
                  ? 'Your session ended. Sign in again to carry on.'
                  : "That page is part of your account. We'll take you there once you're in."}
            </p>
          </Notice>
        </div>
      )}
      <PageTitle docTitle="Sign in">Sign in to your account</PageTitle>
      <p className="mt-2 text-muted">No passwords. We email you a 6-digit code.</p>

      {noLine ? (
        <div className="panel mt-6 p-5 sm:p-6">
          <p className="text-h3">{noLine.split(' ')[0]}, there&apos;s no line on this account yet</p>
          <p className="mt-1 text-muted">Pick a plan and we&apos;ll set one up. You&apos;re already signed in, so you can skip that step.</p>
          <button type="button" className="btn-primary mt-5" onClick={() => navigate('/plans')}>
            Choose a plan
            <Icon name="arrowRight" className="h-4 w-4" />
          </button>
        </div>
      ) : sent ? (
        <form className="panel mt-6 p-5 sm:p-6" onSubmit={verify} noValidate>
          <p className="text-muted">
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
            id="si-code"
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
          <LiveRegion message={busy ? 'Checking your code' : ''} />
        </form>
      ) : (
        <form className="panel mt-6 p-5 sm:p-6" onSubmit={sendCode} noValidate>
          <Field
            id="si-email"
            label="Email"
            type="email"
            autoComplete="email"
            value={email}
            error={emailError}
            onChange={(e) => {
              setEmail(e.target.value);
              setEmailError(null);
            }}
            hint={
              // Rendered before the data source loads, so the form doesn't jump when it arrives.
              <span className="flex flex-wrap items-center gap-x-2 gap-y-3">
                <span>Demo shortcut:</span>
                <button
                  type="button"
                  className="chip"
                  disabled={!shortcuts}
                  onClick={() => {
                    if (!shortcuts) return;
                    setEmail(shortcuts.withLine);
                    setEmailError(null);
                  }}
                >
                  someone with an active line
                </button>
              </span>
            }
          />
          <div className="mt-6">
            <button type="submit" className="btn-primary w-full xs:w-auto" disabled={busy || !source}>
              {(busy || !source) && <Spinner />}
              {!source ? 'Connecting…' : 'Email me a code'}
            </button>
          </div>
          <LiveRegion message={busy ? 'Sending your code' : ''} />
        </form>
      )}

      {failure && (
        <div className="mt-5">
          <Notice tone="bad" title="We couldn't sign you in" role="alert">
            <p>{failure}</p>
          </Notice>
        </div>
      )}
    </div>
  );
}
