import type { Metadata } from 'next';
import Link from 'next/link';
import { PhoneRender } from '@/components/PhoneRender';
import { PageTitle } from '@/components/PageTitle';
import { Amount } from '@/components/ui';
import { getPhones } from '@/server/catalog';
import { FINANCE_MONTHS } from '@/lib/pricing';
import { money } from '@/lib/format';
import { OG_IMAGE } from '@/lib/site';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Phones',
  description: `Unlocked, eSIM-ready phones from Nimbus Mobile, 0% APR over ${FINANCE_MONTHS} months. A fictional carrier, for this demo.`,
  alternates: { canonical: '/phones' },
  openGraph: { title: 'Phones · Nimbus Mobile (demo)', url: '/phones', images: [OG_IMAGE] },
};

/** A server component: the list ships as HTML with no JavaScript of its own. */
export default async function PhonesPage() {
  const { phones } = await getPhones();
  return (
    <div className="mx-auto max-w-6xl px-5 pb-16 pt-8 sm:px-6 sm:pt-12">
      <PageTitle docTitle="Phones">Phones</PageTitle>
      <p className="mt-2 max-w-[40rem] text-muted">
        Every phone is unlocked, eSIM ready and 0% APR over {FINANCE_MONTHS} months. Customers with a line upgrade from their account, with a trade-in quote.
      </p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {phones.map((d) => (
          <li key={d.id}>
            <Link
              href={`/phones/${d.id}`}
              className="group flex h-full flex-col overflow-hidden rounded-lg border border-line bg-surface shadow-1 transition-[border-color,transform] duration-base ease-out hover:-translate-y-0.5 hover:border-line-strong"
            >
              <span className="flex justify-center bg-sunken pb-2 pt-6">
                <PhoneRender deviceId={d.id} color={d.colors[0]?.hex ?? '#262A33'} fold={d.fold} className="h-40 w-auto transition-transform duration-slow ease-out group-hover:scale-[1.03]" />
              </span>
              <span className="flex flex-1 flex-col p-5">
                <span className="flex items-center justify-between gap-2">
                  <span className="text-caption text-muted">{d.maker}</span>
                  <span className="flex items-center gap-1.5" aria-label={`${d.colors.length} colours`}>
                    {d.colors.map((c) => (
                      <span key={c.id} className="h-3.5 w-3.5 rounded-full border border-line-strong" style={{ background: c.hex }} title={c.name} />
                    ))}
                  </span>
                </span>
                <span className="mt-1 text-h3">{d.name}</span>
                <span className="mt-1 flex-1 text-sm text-muted">{d.blurb}</span>
                <span className="mt-4 flex items-end justify-between gap-2 border-t border-line pt-4">
                  <Amount value={d.basePrice / FINANCE_MONTHS} per="/mo" size="sm" />
                  <span className="num pb-1 text-caption text-muted">or {money(d.basePrice)}</span>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
