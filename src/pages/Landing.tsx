import { Link } from 'react-router-dom';
import { firstOpenStep, useStore } from '../store/useStore';
import { PageTitle } from '../components/PageTitle';
import { Icon } from '../components/ui';
import { PLANS } from '../data/catalog';
import { money } from '../lib/format';

export function Landing() {
  const state = useStore();
  const started = state.sim.type !== null;
  const next = firstOpenStep(state);

  const features = [
    { icon: 'esim', title: 'eSIM in a minute', body: 'Generate a QR code and install the profile without waiting for mail.' },
    { icon: 'phone', title: 'Bring your phone', body: 'Check any IMEI for compatibility, or pick a new phone with 0% financing.' },
    { icon: 'swap', title: 'Keep your number', body: 'Move it over with your account PIN and watch each transfer step.' },
    { icon: 'bolt', title: 'Manage it all', body: 'Usage gauges, auto-pay, plan changes and add-ons in one place.' },
  ] as const;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <div className="motion-safe:animate-rise">
          <p className="eyebrow">Prepaid · No contract · No credit check</p>
          <PageTitle docTitle="Get started" className="mt-3 !text-4xl leading-[1.05] sm:!text-5xl lg:!text-6xl">
            Switch to Nimbus in about <span className="text-accent">five minutes</span>.
          </PageTitle>
          <p className="mt-5 max-w-xl text-lg text-muted">
            Pick a SIM or eSIM, bring your phone or get a new one, keep your number, choose a plan and you are online. Plans start at{' '}
            {money(PLANS[0].price).replace('.00', '')}/month.
          </p>
          <div className="mt-8 flex flex-col gap-3 xs:flex-row">
            {state.account ? (
              <Link to="/account" className="btn-primary px-6 text-base">
                Go to my account
                <Icon name="arrowRight" className="h-4 w-4" />
              </Link>
            ) : (
              <Link to={`/activate/${started ? next : 'sim'}`} className="btn-primary px-6 text-base">
                {started ? 'Pick up where you left off' : 'Start activation'}
                <Icon name="arrowRight" className="h-4 w-4" />
              </Link>
            )}
            <button
              type="button"
              className="btn-ghost px-6 text-base"
              onClick={() => {
                const el = document.getElementById('how');
                const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                el?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
                document.getElementById('how-title')?.focus({ preventScroll: true });
              }}
            >
              How it works
            </button>
          </div>
          <p className="mt-4 text-sm text-muted">This is a portfolio demo. Everything runs in your browser with made-up data.</p>
        </div>

        <div className="panel relative mx-auto w-full max-w-sm p-6 motion-safe:animate-rise" aria-hidden="true">
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold">Nimbus · Breeze</span>
            <span className="rounded-full bg-ok/15 px-2 py-0.5 text-xs font-bold text-ok">Active</span>
          </div>
          <div className="mt-6 flex items-center gap-5">
            <svg viewBox="0 0 120 120" className="h-28 w-28 -rotate-90">
              <circle cx="60" cy="60" r="50" fill="none" stroke="#2E3270" strokeWidth="10" />
              <circle cx="60" cy="60" r="50" fill="none" stroke="#B9A7FF" strokeWidth="10" strokeLinecap="round" strokeDasharray="314" strokeDashoffset="190" />
            </svg>
            <div>
              <p className="text-3xl font-extrabold">15.2 GB</p>
              <p className="text-sm text-muted">of 40 GB used</p>
              <p className="mt-2 text-sm text-muted">Renews in 22 days</p>
            </div>
          </div>
          <div className="mt-6 grid grid-cols-3 gap-2 text-center text-xs">
            {['eSIM', '5G', 'Wi-Fi calls'].map((t) => (
              <span key={t} className="rounded-lg border border-line bg-bg/50 py-2 font-semibold">
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>

      <section id="how" aria-labelledby="how-title" className="mt-20 scroll-mt-6">
        <h2 id="how-title" tabIndex={-1} className="text-2xl font-extrabold tracking-tight focus:outline-none">
          What you can do here
        </h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <li key={f.title} className="panel p-5">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/15 text-accent">
                <Icon name={f.icon} className="h-6 w-6" />
              </span>
              <h3 className="mt-4 font-bold">{f.title}</h3>
              <p className="mt-1 text-sm text-muted">{f.body}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
