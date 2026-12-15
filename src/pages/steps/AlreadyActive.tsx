import { useLocation, useNavigate } from 'react-router-dom';
import { useStore, initialFlow } from '../../store/useStore';
import { PageTitle } from '../../components/PageTitle';
import { Icon } from '../../components/ui';
import { DEMO_CUSTOMERS } from '../../data/catalog';
import { seedExistingAccount } from '../../store/seed';

export function AlreadyActive() {
  const location = useLocation();
  const navigate = useNavigate();
  const setAccount = useStore((s) => s.setAccount);
  const setFlow = useStore((s) => s.setFlow);
  const email = (location.state as { email?: string } | null)?.email ?? 'alex@nimbus.example';
  const customer = DEMO_CUSTOMERS[email] ?? { name: 'Alex Moreno' };

  const goToAccount = () => {
    setAccount(seedExistingAccount(email, customer.name));
    setFlow({ ...initialFlow });
    navigate('/account');
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-12 text-center sm:py-20">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-sky/15 text-sky">
        <Icon name="phone" className="h-8 w-8" />
      </span>
      <PageTitle docTitle="You already have a line" className="mt-5">
        You already have an active line
      </PageTitle>
      <p className="mt-3 text-muted">
        {customer.name.split(' ')[0]}, the account for <span className="text-ink">{email}</span> already has a Nimbus line. Manage it, change your plan or
        upgrade your phone from your account.
      </p>
      <div className="mt-8 flex flex-col justify-center gap-3 xs:flex-row">
        <button type="button" className="btn-primary px-6" onClick={goToAccount}>
          Go to my account
          <Icon name="arrowRight" className="h-4 w-4" />
        </button>
        <button type="button" className="btn-ghost px-6" onClick={() => navigate('/activate/signin')}>
          Use a different email
        </button>
      </div>
    </div>
  );
}
