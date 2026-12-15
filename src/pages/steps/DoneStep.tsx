import { Link, Navigate } from 'react-router-dom';
import { useStore } from '../../store/useStore';
import { StepLayout } from '../../components/StepLayout';
import { QrCode } from '../../components/QrCode';
import { AppBadges } from '../../components/AppBadges';
import { EsimInstall } from '../../components/EsimInstall';
import { Icon } from '../../components/ui';
import { planById } from '../../data/catalog';
import { brandName } from '../../lib/cards';
import { formatPhone, money } from '../../lib/format';

export function DoneStep() {
  const flow = useStore((s) => s.flow);
  const account = useStore((s) => s.account);
  const setFlow = useStore((s) => s.setFlow);
  if (!account || !flow.orderId) return <Navigate to="/" replace />;
  const plan = planById(account.planId);
  const paid = account.transactions.find((t) => t.id === flow.orderId)?.amount ?? 0;
  const option = flow.sim.option;

  return (
    <StepLayout
      step="done"
      title={`You're in, ${account.holderName.split(' ')[0]}!`}
      intro={
        <>
          Your Nimbus number is <span className="num font-semibold text-ink">{formatPhone(account.number)}</span>. Finish setting up in the app. It takes about a minute.
        </>
      }
      aside={false}
      backTo={null}
    >
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-12">
        <div className="space-y-6">
          <section aria-labelledby="app-title" className="panel grid gap-6 p-5 sm:grid-cols-[180px_minmax(0,1fr)] sm:p-6">
            <div className="mx-auto w-full max-w-[180px]">
              <QrCode value={`https://app.nimbus.example/finish?order=${flow.orderId}`} label="QR code that opens the Nimbus app to finish setup" />
            </div>
            <div>
              <h2 id="app-title" className="text-h3">
                Finish in the app
              </h2>
              <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-muted marker:font-semibold marker:text-ink">
                <li>Scan the code with your phone, or download the app.</li>
                <li>Sign in with {account.email}.</li>
                <li>{option === 'esim' ? 'Install your eSIM (you can also do it below).' : option === 'ship' ? 'Insert the SIM when it arrives.' : 'Insert your SIM card and restart the phone.'}</li>
              </ol>
              <div className="mt-4">
                <AppBadges />
              </div>
            </div>
          </section>

          {option === 'esim' && (
            <section aria-labelledby="esim-title" className="panel p-5 sm:p-6">
              <h2 id="esim-title" className="text-h3">
                Install your eSIM
              </h2>
              <p className="mb-5 mt-1 text-sm text-muted">On Wi-Fi, scan the code with the phone you're activating, or tap install if you're on it now.</p>
              <EsimInstall
                status={flow.esim.status}
                activationCode={flow.esim.activationCode}
                onStatus={(status) => setFlow((f) => ({ esim: { ...f.esim, status } }))}
              />
            </section>
          )}
          {option === 'ship' && account.address && (
            <section className="panel p-5 sm:p-6">
              <h2 className="text-h3">Your SIM is on its way</h2>
              <p className="mt-1 text-sm text-muted">
                Shipping to {account.address.line1}, {account.address.city}, {account.address.state} {account.address.zip}. Arrives in 2 to 4 business days. Tracking{' '}
                <span className="num text-ink">NMS{flow.orderId.slice(3)}</span>.
              </p>
            </section>
          )}

          <div className="flex flex-col gap-3 border-t border-line pt-6 xs:flex-row xs:items-center xs:justify-between">
            <p className="text-sm text-muted">In the real app you'd land in your account next.</p>
            <Link to="/account" className={option === 'esim' && flow.esim.status !== 'installed' ? 'btn-secondary' : 'btn-primary'}>
              Go to my account
              <Icon name="arrowRight" className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div aria-label="Order details" role="region">
          <dl className="panel divide-y divide-line p-0 text-sm [&>div]:px-5 [&>div]:py-3.5">
            <div>
              <dt className="text-muted">Order</dt>
              <dd className="num font-semibold">{flow.orderId}</dd>
            </div>
            <div>
              <dt className="text-muted">Your number</dt>
              <dd className="num font-semibold">{formatPhone(account.number)}</dd>
            </div>
            <div>
              <dt className="text-muted">Plan</dt>
              <dd className="font-semibold">
                {plan?.name} · {plan?.trialDays ? `free for ${plan.trialDays} days` : `${money(plan?.price ?? 0)}/mo`}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Paid today (test mode)</dt>
              <dd className="num font-semibold">
                {money(paid)} · {brandName[account.card.brand]} •••• {account.card.last4}
              </dd>
            </div>
            {account.balance > 0 && (
              <div>
                <dt className="text-muted">Balance</dt>
                <dd className="font-semibold text-success">{money(account.balance)} voucher credit</dd>
              </div>
            )}
            <div>
              <dt className="text-muted">Keep your old number?</dt>
              <dd>
                Move it in any time from{' '}
                <Link to="/account/transfer" className="link">
                  Transfer a number
                </Link>
                .
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </StepLayout>
  );
}
