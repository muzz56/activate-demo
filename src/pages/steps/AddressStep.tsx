import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../../store/useStore';
import { StepLayout } from '../../components/StepLayout';
import { AddressForm, emptyAddress } from '../../components/AddressForm';
import { Icon, Notice } from '../../components/ui';
import { getSource } from '../../data';

export function AddressStep() {
  const flow = useStore((s) => s.flow);
  const setFlow = useStore((s) => s.setFlow);
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  return (
    <StepLayout step="address" title="Where should we send your SIM?" intro="Standard shipping is free and takes 2 to 4 business days. We only ship within the US.">
      {error && (
        <div className="mb-5">
          <Notice tone="bad" title="We couldn't save that address" role="alert">
            {error} Check the address, then use Continue to try again.
          </Notice>
        </div>
      )}
      <div className="panel p-5 sm:p-6">
        <AddressForm
          initial={flow.address ?? { ...emptyAddress, name: flow.user?.name ?? '' }}
          submitLabel={
            <>
              Continue to payment
              <Icon name="arrowRight" className="h-4 w-4" />
            </>
          }
          onSubmit={async (address) => {
            setError(null);
            const r = await (await getSource()).setShipping(flow.quote!, address);
            if (!r.ok) {
              setError(r.error);
              return;
            }
            setFlow({ address, quote: r.value });
            navigate('/activate/payment');
          }}
        />
      </div>
    </StepLayout>
  );
}
