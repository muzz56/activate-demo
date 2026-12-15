import { Link, useNavigate } from 'react-router-dom';
import { FLOW_STEPS, flowStarted, initialFlow, resumeStep, useStore } from '../store/useStore';
import { PageTitle } from '../components/PageTitle';
import { Icon } from '../components/ui';
import { PLANS } from '../data/catalog';
import { money } from '../lib/format';
import { seedExistingAccount } from '../store/seed';

export function Landing() {
  const state = useStore();
  const setAccount = useStore((s) => s.setAccount);
  const setFlow = useStore((s) => s.setFlow);
  const navigate = useNavigate();
  const started = flowStarted(state);
  const next = resumeStep(state);
  const nextTitle = FLOW_STEPS.find((s) => s.id === next)?.title ?? '';

  const explore = () => {
    setAccount(seedExistingAccount('alex@nimbus.example', 'Alex Moreno'));
    setFlow({ ...initialFlow });
    navigate('/account');
  };

  const features = [
    { icon: 'esim', title: 'eSIM, SIM by mail or your own', body: 'Three SIM paths, with options switched off when a plan or stock does not allow them.' },
    { icon: 'refresh', title: 'Leave and come back', body: 'Progress and a 30-minute quote are saved. Expired quotes send you back to SIM choice.' },
    { icon: 'bolt', title: 'A full account area', body: 'Usage, add-ons cart, balance, auto-pay, history, promos, referrals and number transfers.' },
    { icon: 'phone', title: 'Phone upgrades', body: 'Eligibility, browse, trade-in, financing, delivery or pickup and an order tracker.' },
  ] as const;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
      {started && !state.account && (
        <div className="panel mb-8 flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between" role="status">
          <p>
            <span className="font-semibold">Welcome back.</span> <span className="text-muted">Your activation is saved. Pick up at: {nextTitle}.</span>
          </p>
          <Link to="/activate" className="btn-primary">
            Resume
            <Icon name="arrowRight" className="h-4 w-4" />
          </Link>
        </div>
      )}
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <div className="motion-safe:animate-rise">
          <p className="eyebrow">Prepaid · No contract · No credit check</p>
          <PageTitle docTitle="Get started" className="mt-3 !text-4xl leading-[1.05] sm:!text-5xl lg:!text-6xl">
            Switch to Nimbus in about <span className="text-accent">five minutes</span>.
          </PageTitle>
          <p className="mt-5 max-w-xl text-lg text-muted">
            Try it free for 30 days, or pick a plan from {money(PLANS[1].price).replace('.00', '')}/month. Get an eSIM in a minute, keep your number and manage everything from
            your account.
          </p>
          <div className="mt-8 flex flex-col gap-3 xs:flex-row">
            {state.account ? (
              <Link to="/account" className="btn-primary px-6 text-base">
                Go to my account
                <Icon name="arrowRight" className="h-4 w-4" />
              </Link>
            ) : (
              <Link to={started ? '/activate' : '/activate/plan'} className="btn-primary px-6 text-base">
                {started ? 'Resume activation' : 'See plans'}
                <Icon name="arrowRight" className="h-4 w-4" />
              </Link>
            )}
            {!state.account && (
              <button type="button" className="btn-ghost px-6 text-base" onClick={explore}>
                Explore an existing account
              </button>
            )}
          </div>
          <p className="mt-4 text-sm text-muted">A portfolio demo: everything runs in your browser with made-up data.</p>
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
            {['eSIM', '5G+', 'Wi-Fi calls'].map((t) => (
              <span key={t} className="rounded-lg border border-line bg-bg/50 py-2 font-semibold">
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>

      <section aria-labelledby="how-title" className="mt-20">
        <h2 id="how-title" className="text-2xl font-extrabold tracking-tight">
          What this demo covers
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
