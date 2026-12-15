import { Figure, Skeleton } from './ui';

const TONES = { brand: 'var(--nb-brand)', info: 'var(--nb-info)', success: 'var(--nb-success)' } as const;

export function Gauge({
  value,
  max,
  label,
  center,
  centerSub,
  sub,
  tone = 'brand',
  unlimited,
  size = 'md',
}: {
  value: number;
  max: number;
  label: string;
  center: string;
  centerSub: string;
  sub: string;
  tone?: keyof typeof TONES;
  unlimited?: boolean;
  size?: 'sm' | 'md';
}) {
  const r = 52;
  const c = 2 * Math.PI * r;
  // Rings show what's left, so a full ring means a fresh month.
  const left = unlimited ? 1 : max > 0 ? Math.max(0, Math.min(1, 1 - value / max)) : 0;
  const low = !unlimited && left <= 0.15;
  return (
    <figure className="flex flex-col items-center text-center">
      <div className={`relative ${size === 'sm' ? 'h-[120px] w-[120px]' : 'h-36 w-36'}`} role="img" aria-label={`${label}: ${sub}`}>
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden="true">
          <circle cx="60" cy="60" r={r} fill="none" stroke="var(--nb-raised)" strokeWidth="9" />
          <circle
            cx="60"
            cy="60"
            r={r}
            fill="none"
            stroke={low ? 'var(--nb-danger)' : TONES[tone]}
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - left)}
            strokeOpacity={unlimited ? 0.55 : 1}
            className="transition-[stroke-dashoffset] duration-slow ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center" aria-hidden="true">
          <Figure value={center} className={`font-display font-bold tracking-[-0.02em] ${size === 'sm' ? 'text-[22px] leading-7' : 'text-[26px] leading-8'}`} />
          <span className="text-caption text-muted">{centerSub}</span>
        </div>
      </div>
      <figcaption className="mt-3" aria-hidden="true">
        <span className="block text-sm font-semibold">{label}</span>
        <span className="num block text-sm text-muted">{sub}</span>
      </figcaption>
    </figure>
  );
}

export function GaugeSkeleton({ size = 'md' }: { size?: 'sm' | 'md' }) {
  return (
    <div className="flex flex-col items-center">
      <span aria-hidden="true" className={`skeleton block rounded-full border-[9px] border-raised bg-transparent ${size === 'sm' ? 'h-[120px] w-[120px]' : 'h-36 w-36'}`} />
      <Skeleton className="mt-3 h-4 w-12" />
      <Skeleton className="mt-1.5 h-4 w-24" />
    </div>
  );
}
