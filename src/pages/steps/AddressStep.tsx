import { useNavigate } from 'react-router-dom';
import { useStore } from '../../store/useStore';
import { StepLayout } from '../../components/StepLayout';
import { AddressForm, emptyAddress } from '../../components/AddressForm';
import { Icon } from '../../components/ui';
import { latency } from '../../lib/sim';

export function AddressStep() {
  const flow = useStore((s) => s.flow);
  const setFlow = useStore((s) => s.setFlow);
  const navigate = useNavigate();
  return (
    <StepLayout step="address" title="Where should we send your SIM?" intro="Standard shipping is free and takes 2 to 4 business days. We only ship within the US.">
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
            await latency(300, 600);
            setFlow({ address });
            navigate('/activate/payment');
          }}
        />
      </div>
    </StepLayout>
  );
}
