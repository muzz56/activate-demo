/** Horizontal usage bar; greyed out with a reason when the add-on cannot be used. */
export function UsageBar({ label, used, total, unit, blocked }: { label: string; used: number; total: number; unit: string; blocked?: string | null }) {
  const pct = total > 0 ? Math.min(100, (used / total) * 100) : 0;
  return (
    <div>
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2 text-sm">
        <span className={`font-semibold ${blocked ? 'text-muted' : ''}`}>{label}</span>
        <span className="num text-muted">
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
        className="h-1.5 overflow-hidden rounded-full bg-raised"
      >
        <div
          className={`h-full w-full rounded-full transition-transform duration-slow ease-out ${blocked ? 'bg-line-strong' : pct > 85 ? 'bg-danger' : 'bg-brand'}`}
          style={{ transform: `translateX(${pct - 100}%)` }}
        />
      </div>
      {blocked && <p className="mt-1.5 text-caption text-muted">{blocked}</p>}
    </div>
  );
}
