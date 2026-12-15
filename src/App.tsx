import { HashRouter, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { useEffect } from 'react';
import { Header, TestModeRibbon } from './components/Header';
import { Landing } from './pages/Landing';
import { SimStep } from './pages/steps/SimStep';
import { DeviceStep } from './pages/steps/DeviceStep';
import { NumberStep } from './pages/steps/NumberStep';
import { PlanStep } from './pages/steps/PlanStep';
import { CheckoutStep } from './pages/steps/CheckoutStep';
import { Success } from './pages/Success';
import { Dashboard } from './pages/Dashboard';
import { PageTitle } from './components/PageTitle';
import { STEPS, canVisit, firstOpenStep, useStore, type StepId } from './store/useStore';

const stepPages: Record<StepId, () => JSX.Element> = {
  sim: SimStep,
  device: DeviceStep,
  number: NumberStep,
  plan: PlanStep,
  checkout: CheckoutStep,
};

function StepRoute() {
  const { step } = useParams();
  const state = useStore();
  if (state.account) return <Navigate to="/success" replace />;
  const known = STEPS.some((s) => s.id === step);
  if (!known) return <Navigate to={`/activate/${firstOpenStep(state)}`} replace />;
  const id = step as StepId;
  if (!canVisit(state, id)) return <Navigate to={`/activate/${firstOpenStep(state)}`} replace />;
  const Page = stepPages[id];
  return <Page key={id} />;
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

export default function App() {
  return (
    <HashRouter>
      <ScrollToTop />
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('main')?.focus();
        }}
        className="sr-only z-50 rounded-lg bg-accent px-4 py-2 font-semibold text-bg focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Skip to content
      </a>
      <div className="flex min-h-screen flex-col">
        <TestModeRibbon />
        <Header />
        <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/activate" element={<Navigate to="/activate/sim" replace />} />
            <Route path="/activate/:step" element={<StepRoute />} />
            <Route path="/success" element={<Success />} />
            <Route path="/account" element={<Dashboard />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <footer className="border-t border-line/70">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p>Fictional brand and data. Built with AI-assisted engineering (Claude Code).</p>
            <p className="flex gap-4">
              <a className="underline-offset-4 hover:text-ink hover:underline" href="https://github.com/muzz56/activate-demo">
                Source
              </a>
              <a className="underline-offset-4 hover:text-ink hover:underline" href="https://muzz56.github.io/portfolio/">
                Portfolio
              </a>
            </p>
          </div>
        </footer>
      </div>
    </HashRouter>
  );
}
