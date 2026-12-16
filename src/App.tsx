import { HashRouter, Link, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useEffect } from 'react';
import { Header, TestModeRibbon } from './components/Header';
import { Landing } from './pages/Landing';
import { PlanStep } from './pages/steps/PlanStep';
import { SignInStep } from './pages/steps/SignInStep';
import { AlreadyActive } from './pages/steps/AlreadyActive';
import { SimStep } from './pages/steps/SimStep';
import { DeviceStep } from './pages/steps/DeviceStep';
import { AddressStep } from './pages/steps/AddressStep';
import { PaymentStep } from './pages/steps/PaymentStep';
import { DoneStep } from './pages/steps/DoneStep';
import { AccountRoutes } from './pages/account/AccountRoutes';
import { Notice } from './components/ui';
import { PageTitle } from './components/PageTitle';
import { DemoControls } from './components/DemoControls';
import { AboutButton } from './components/AboutDialog';
import { FLOW_STEPS, canVisit, initialFlow, resumeProblem, resumeStep, useStore, type StepId } from './store/useStore';
import { getSource, onSignedOut, useSourceStatus } from './data';

const stepPages: Record<StepId, () => JSX.Element> = {
  plan: PlanStep,
  signin: SignInStep,
  sim: SimStep,
  device: DeviceStep,
  address: AddressStep,
  payment: PaymentStep,
  done: DoneStep,
};

const AFTER_SIM: StepId[] = ['device', 'address', 'payment'];

/** Sends a returning visitor back to SIM choice when their saved quote no longer holds. */
function ResumeRedirect({ reason }: { reason: string }) {
  const setFlow = useStore((s) => s.setFlow);
  const navigate = useNavigate();
  useEffect(() => {
    setFlow((f) => {
      const unavailable = reason.startsWith('The SIM option');
      return { notice: reason, quote: null, sim: unavailable ? { option: null, iccid: '', checked: false } : f.sim };
    });
    navigate('/activate/sim', { replace: true });
  }, [reason, setFlow, navigate]);
  return null;
}

function StepRoute() {
  const { step } = useParams();
  const state = useStore();
  const id = step as StepId;
  if (!FLOW_STEPS.some((s) => s.id === id)) return <Navigate to={`/activate/${resumeStep(state)}`} replace />;
  if (state.account && id !== 'done') return <Navigate to={state.flow.orderId ? '/activate/done' : '/account'} replace />;
  if (id === 'done' && !state.flow.orderId) return <Navigate to={`/activate/${resumeStep(state)}`} replace />;
  const problem = AFTER_SIM.includes(id) ? resumeProblem(state) : null;
  if (problem) return <ResumeRedirect reason={problem} />;
  if (id !== 'done' && !canVisit(state, id)) return <Navigate to={`/activate/${resumeStep(state)}`} replace />;
  const Page = stepPages[id];
  return <Page key={id} />;
}

function ResumeEntry() {
  const state = useStore();
  if (state.account) return <Navigate to="/account" replace />;
  return <Navigate to={`/activate/${resumeStep(state)}`} replace />;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <PageTitle docTitle="Not found">That page does not exist</PageTitle>
      <a href="#/" className="btn-primary mt-6">
        Back to start
      </a>
    </div>
  );
}

/** Shown after the API session ends, so a vanished account has a reason and a way back. */
function SignedOutBanner() {
  const reason = useSourceStatus((s) => s.signedOut);
  if (!reason) return null;
  return (
    <div className="mx-auto mt-6 max-w-6xl px-5 sm:px-6">
      <Notice tone="warm" title={reason === 'expired' ? 'Your demo session ended' : 'You were signed out'} role="status">
        <p>
          {reason === 'expired'
            ? 'Demo accounts reset an hour after you last use them. Sign in again for a fresh copy.'
            : 'Your session ended. Sign in again to carry on.'}
        </p>
        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
          <Link to="/activate/signin" className="link" onClick={() => useSourceStatus.setState({ signedOut: null })}>
            Sign in again
          </Link>
          <button type="button" className="link" onClick={() => useSourceStatus.setState({ signedOut: null })}>
            Dismiss
          </button>
        </div>
      </Notice>
    </div>
  );
}

/** Picks the data source once, and sets aside saved progress that belongs to the other one. */
function SourceGuard() {
  useEffect(() => {
    onSignedOut((reason) => {
      useStore.setState((s) => ({ account: s.account?.source === 'api' ? null : s.account, flow: s.flow.source === 'api' ? { ...initialFlow } : s.flow }));
      useSourceStatus.setState({ signedOut: reason === 'DEMO_SESSION_EXPIRED' ? 'expired' : 'ended' });
    });
    void getSource().then((src) => {
      const s = useStore.getState();
      const flowSource = s.flow.source;
      const patch: Partial<typeof s> = {};
      if (flowSource && flowSource !== src.kind) patch.flow = { ...initialFlow };
      if (s.account && (s.account.source ?? 'mock') !== src.kind) {
        patch.account = null;
        patch.flow = { ...initialFlow };
      }
      if (Object.keys(patch).length) useStore.setState(patch);
    });
  }, []);
  return null;
}

export default function App() {
  return (
    <HashRouter>
      <ScrollToTop />
      <SourceGuard />
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('main')?.focus();
        }}
        className="sr-only z-50 rounded-pill bg-brand px-5 py-3 font-semibold text-on-brand focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Skip to content
      </a>
      <div className="flex min-h-screen flex-col">
        <TestModeRibbon />
        <Header />
        <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
          <SignedOutBanner />
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/activate" element={<ResumeEntry />} />
            <Route path="/activate/already-active" element={<AlreadyActive />} />
            <Route path="/activate/:step" element={<StepRoute />} />
            <Route path="/account/*" element={<AccountRoutes />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <footer className="border-t border-line pb-20 sm:pb-16">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p>Fictional brand and data. Built with AI-assisted engineering (Claude Code).</p>
            <p className="flex flex-wrap gap-x-5 gap-y-2">
              <AboutButton />
              <a className="underline-offset-4 hover:text-ink hover:underline" href="https://github.com/muzz56/activate-demo">
                Source
              </a>
              <a className="underline-offset-4 hover:text-ink hover:underline" href="https://muzz56.github.io/portfolio/">
                Portfolio
              </a>
            </p>
          </div>
        </footer>
        <DemoControls />
      </div>
    </HashRouter>
  );
}
