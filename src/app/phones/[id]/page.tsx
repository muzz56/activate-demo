import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PageTitle } from '@/components/PageTitle';
import { Amount, Icon } from '@/components/ui';
import { PhoneColors } from '@/views/phones/PhoneColors';
import { getPhone, getPhones } from '@/server/catalog';
import { DEVICES, devicePrice, storageLabel } from '@/data/catalog';
import { FINANCE_MONTHS } from '@/lib/pricing';
import { money } from '@/lib/format';

export const revalidate = 3600;

/** Every phone is prerendered at build. A phone the API adds later renders on first visit, then is cached. */
export async function generateStaticParams() {
  const { phones } = await getPhones();
  return (phones.length ? phones : DEVICES).map((p) => ({ id: p.id }));
}

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const { phone } = await getPhone(id);
  if (!phone) return { title: 'Phone not found' };
  return {
    title: `${phone.name} by ${phone.maker}`,
    description: `${phone.name}: ${phone.blurb} From ${money(phone.basePrice / FINANCE_MONTHS)}/mo for ${FINANCE_MONTHS} months at 0% APR, or ${money(phone.basePrice)}. A fictional phone, for this demo.`,
    alternates: { canonical: `/phones/${phone.id}` },
    openGraph: { title: `${phone.name} · Nimbus Mobile (demo)`, url: `/phones/${phone.id}` },
  };
}

export default async function PhonePage({ params }: Props) {
  const { id } = await params;
  const { phone, stock, source } = await getPhone(id);
  if (!phone) notFound();
  const firstColor = phone.colors[0]?.id;
  const inStock = (gb: number) => (source === 'api' ? stock[`${phone.id}-${firstColor}-${gb}`.toLowerCase()] !== false : true);

  return (
    <div className="mx-auto max-w-6xl px-5 pb-16 pt-6 sm:px-6 sm:pt-8">
      <nav aria-label="Breadcrumb">
        <Link href="/phones" className="-ml-1 mb-3 inline-flex min-h-[44px] items-center gap-1.5 rounded-xs px-1 text-sm font-semibold text-muted transition-colors duration-fast hover:text-ink">
          <Icon name="arrowLeft" className="h-4 w-4" />
          All phones
        </Link>
      </nav>
      <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12">
        <div className="md:sticky md:top-8 md:self-start">
          <PhoneColors deviceId={phone.id} colors={phone.colors} fold={phone.fold} />
        </div>
        <div>
          <p className="text-sm font-medium text-muted">{phone.maker}</p>
          <PageTitle docTitle={`${phone.name} by ${phone.maker}`}>{phone.name}</PageTitle>
          <p className="mt-1 max-w-[34rem] text-muted">{phone.blurb}</p>
          <div className="mt-6 flex flex-wrap items-end gap-x-4 gap-y-1">
            <Amount value={phone.basePrice / FINANCE_MONTHS} per="/mo" size="lg" />
            <p className="num pb-1.5 text-sm text-muted">
              for {FINANCE_MONTHS} months at 0% APR, or {money(phone.basePrice)}
            </p>
          </div>

          <section aria-labelledby="storage-title" className="mt-8">
            <h2 id="storage-title" className="mb-3 text-sm font-semibold">
              Storage
            </h2>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {phone.storage.map((st) => (
                <li key={st.gb} className="rounded-md border border-line bg-surface px-4 py-3">
                  <span className="block font-semibold">{storageLabel(st.gb)}</span>
                  <span className="num block text-caption text-muted">{money(devicePrice(phone, st.gb) / FINANCE_MONTHS)}/mo</span>
                  {!inStock(st.gb) && <span className="mt-1 block text-caption text-warning">Out of stock</span>}
                </li>
              ))}
            </ul>
          </section>

          <div className="mt-8 flex flex-col gap-3 xs:flex-row xs:flex-wrap xs:items-center">
            <Link href={`/account/upgrade/phones/${phone.id}`} className="btn-primary">
              Upgrade to this phone
              <Icon name="arrowRight" className="h-[18px] w-[18px]" />
            </Link>
            <Link href="/plans" className="btn-quiet">
              New to Nimbus? See plans
            </Link>
          </div>
          <p className="mt-3 flex items-center gap-2 text-sm text-muted">
            <Icon name="truck" className="h-4 w-4" />
            Free delivery in 2 days, or pick up in store
          </p>

          <section aria-labelledby="specs-title" className="mt-10 border-t border-line pt-6">
            <h2 id="specs-title" className="text-h3">
              Highlights
            </h2>
            <ul className="mt-3 divide-y divide-line text-sm">
              {phone.specs.map((s) => (
                <li key={s} className="flex items-center gap-3 py-3">
                  <Icon name="check" className="h-4 w-4 shrink-0 text-success" />
                  {s}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
