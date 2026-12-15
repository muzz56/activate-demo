export function Gauge({
  value,
  max,
  label,
  center,
  centerSub,
  sub,
  tone = 'accent',
  unlimited,
  size = 'md',
}: {
  value: number;
  max: number;
  label: string;
  center: string;
  centerSub: string;
  sub: string;
  tone?: 'accent' | 'sky' | 'warm';
  unlimited?: boolean;
  size?: 'sm' | 'md';
}) {
  const r = 52;
  const c = 2 * Math.PI * r;
  const pct = unlimited ? 1 : max > 0 ? Math.max(0, Math.min(1, value / max)) : 0;
  const stroke = { accent: '#B9A7FF', sky: '#7FD8FF', warm: '#FFC857' }[tone];
  const high = !unlimited && pct >= 0.85;
  return (
    <figure className="flex flex-col items-center text-center">
      <div className={`relative ${size === 'sm' ? 'h-28 w-28' : 'h-36 w-36'}`} role="img" aria-label={`${label}: ${sub}`}>
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden="true">
          <circle cx="60" cy="60" r={r} fill="none" stroke="#2E3270" strokeWidth="10" />
          <circle
            cx="60"
            cy="60"
            r={r}
            fill="none"
            stroke={high ? '#FF9AA8' : stroke}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - pct)}
            strokeOpacity={unlimited ? 0.35 : 1}
            className="transition-[stroke-dashoffset] duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center" aria-hidden="true">
          <span className={`${size === 'sm' ? 'text-lg' : 'text-2xl'} font-extrabold tracking-tight`}>{center}</span>
          <span className="text-xs text-muted">{centerSub}</span>
        </div>
      </div>
      <figcaption className="mt-2" aria-hidden="true">
        <span className="block font-semibold">{label}</span>
        <span className="block text-sm text-muted">{sub}</span>
      </figcaption>
    </figure>
  );
}
