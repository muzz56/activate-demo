import { ImageResponse } from 'next/og';
import { getPhone, getPhones } from '@/server/catalog';
import { DEVICES } from '@/data/catalog';
import { FINANCE_MONTHS } from '@/lib/pricing';

/** A social card for each phone, drawn at build time from the same data as the page. */
export const alt = 'A phone from Nimbus Mobile, a fictional carrier';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const revalidate = 3600;

export async function generateStaticParams() {
  const { phones } = await getPhones();
  return (phones.length ? phones : DEVICES).map((p) => ({ id: p.id }));
}

const dollars = (n: number) => `$${n.toFixed(2).replace(/\.00$/, '')}`;

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { phone } = await getPhone(id);
  const name = phone?.name ?? 'Nimbus phones';
  const maker = phone?.maker ?? 'Nimbus Mobile';
  const colors = phone?.colors.slice(0, 4) ?? [];
  const body = colors[0]?.hex ?? '#3A3431';
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: '#151312', color: '#F7F2EE', padding: 72, fontFamily: 'sans-serif' }}>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ width: 40, height: 40, borderRadius: 999, background: '#FF5A36' }} />
            <div style={{ fontSize: 30, fontWeight: 700 }}>Nimbus Mobile</div>
            <div style={{ fontSize: 22, color: '#B5ACA6', marginLeft: 8 }}>demo</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: 30, color: '#B5ACA6' }}>{maker}</div>
            <div style={{ fontSize: 88, fontWeight: 700, letterSpacing: -3, lineHeight: 1.05 }}>{name}</div>
            {phone && (
              <div style={{ fontSize: 36, marginTop: 20, display: 'flex' }}>
                <span style={{ color: '#FF5A36', fontWeight: 700 }}>{dollars(phone.basePrice / FINANCE_MONTHS)}/mo</span>
                <span style={{ color: '#B5ACA6', marginLeft: 16 }}>0% APR, or {dollars(phone.basePrice)}</span>
              </div>
            )}
          </div>
          <div style={{ display: 'flex', gap: 14 }}>
            {colors.map((c) => (
              <div key={c.id} style={{ width: 36, height: 36, borderRadius: 999, background: c.hex, border: '2px solid #4A423E' }} />
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 380 }}>
          <div style={{ width: 250, height: 480, borderRadius: 44, background: body, border: '6px solid #2A2421', display: 'flex', padding: 22 }}>
            <div style={{ width: 86, height: 86, borderRadius: 26, background: '#100E0D', display: 'flex' }} />
          </div>
        </div>
      </div>
    ),
    size,
  );
}
