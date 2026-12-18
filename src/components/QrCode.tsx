'use client';

import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

const GRID = 6;
const TILES = Array.from({ length: GRID * GRID }, (_, i) => ({ row: Math.floor(i / GRID), col: i % GRID }));

/** Renders a QR code locally as inline SVG: no network call. White tiles lift off in a sweep, so the code assembles. */
export function QrCode({ value, label }: { value: string; label: string }) {
  const [svg, setSvg] = useState('');
  useEffect(() => {
    let alive = true;
    QRCode.toString(value, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#1E1A18', light: '#ffffff' } })
      .then((out) => alive && setSvg(out))
      .catch(() => alive && setSvg(''));
    return () => {
      alive = false;
    };
  }, [value]);
  return (
    <div className="relative aspect-square w-full max-w-[220px] overflow-hidden rounded-md border border-line bg-white p-2">
      <div role="img" aria-label={label} className="h-full w-full [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: svg }} />
      {svg && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid grid-cols-6 grid-rows-6 motion-reduce:hidden">
          {TILES.map(({ row, col }) => (
            <span key={`${row}-${col}`} className="qr-tile" style={{ '--d': row + col } as React.CSSProperties} />
          ))}
        </div>
      )}
    </div>
  );
}
