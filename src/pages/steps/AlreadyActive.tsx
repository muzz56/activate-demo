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
  const email = (location.state as { email?: string } | null)?.email ?? 'sam@nimbus.example';
  const customer = DEMO_CUSTOMERS[email] ?? { name: 'Sam Okafor' };

  const goToAccount = () => {
    setAccount(seedExistingAccount(email, customer.name));
    setFlow({ ...initialFlow });
    navigate('/account');
  };

  return (
    <div className="mx-auto max-w-xl px-5 py-12 sm:py-20">
      <span className="flex h-12 w-12 items-center justify-center rounded-md bg-raised text-ink">
        <Icon name="phone" className="h-6 w-6" />
      </span>
      <PageTitle docTitle="You already have a line" className="mt-5">
        You already have an active line
      </PageTitle>
      <p className="mt-3 max-w-[34rem] text-muted">
        {customer.name.split(' ')[0]}, the account for <span className="text-ink">{email}</span> already has a Nimbus line. Manage it, change your plan or
        upgrade your phone from your account.
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button type="button" className="btn-primary" onClick={goToAccount}>
          Go to my account
          <Icon name="arrowRight" className="h-4 w-4" />
        </button>
        <button type="button" className="btn-quiet" onClick={() => navigate('/activate/signin')}>
          Use a different email
        </button>
      </div>
    </div>
  );
}
