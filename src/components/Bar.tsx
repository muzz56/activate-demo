/** Horizontal usage bar; greyed out with a reason when the add-on cannot be used. */
export function UsageBar({ label, used, total, unit, blocked }: { label: string; used: number; total: number; unit: string; blocked?: string | null }) {
  const pct = total > 0 ? Math.min(100, (used / total) * 100) : 0;
  return (
    <div className={blocked ? 'opacity-55' : ''}>
      <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-2 text-sm">
        <span className="font-semibold">{label}</span>
        <span className="font-mono text-xs text-muted">
          {used} of {total} {unit}
        </span>
      </div>
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={used}
        aria-valuetext={`${used} of ${total} ${unit} used${blocked ? `. Not usable: ${blocked}` : ''}`}
        className="h-2.5 overflow-hidden rounded-full bg-bg"
      >
        <div className={`h-full rounded-full ${blocked ? 'bg-muted/40' : pct > 85 ? 'bg-bad' : 'bg-gradient-to-r from-accent-strong to-sky'}`} style={{ width: `${pct}%` }} />
      </div>
      {blocked && <p className="mt-1.5 text-xs text-muted">{blocked}</p>}
    </div>
  );
}
