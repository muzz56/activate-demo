'use client';

import { useId, type ReactNode, type InputHTMLAttributes, forwardRef } from 'react';
import * as L from 'lucide-react';

export function Spinner({ className = '' }: { className?: string }) {
  return (
    <svg className={`h-4 w-4 motion-safe:animate-spin ${className}`} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeOpacity=".25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

const ICONS = {
  check: L.Check,
  alert: L.CircleAlert,
  info: L.Info,
  arrowRight: L.ArrowRight,
  arrowLeft: L.ArrowLeft,
  chevronRight: L.ChevronRight,
  chevronDown: L.ChevronDown,
  sim: L.CreditCard,
  simCard: L.Cpu,
  esim: L.QrCode,
  phone: L.Smartphone,
  bag: L.ShoppingBag,
  hash: L.Gift,
  swap: L.ArrowLeftRight,
  card: L.CreditCard,
  lock: L.Lock,
  refresh: L.RefreshCw,
  reset: L.RotateCcw,
  plus: L.Plus,
  minus: L.Minus,
  close: L.X,
  bolt: L.Zap,
  globe: L.Globe,
  download: L.Download,
  home: L.House,
  usage: L.ChartNoAxesColumn,
  wallet: L.Wallet,
  tag: L.Tag,
  package: L.Package,
  truck: L.Truck,
  store: L.Store,
  shield: L.ShieldCheck,
  wifi: L.Wifi,
  signal: L.Signal,
  plane: L.Plane,
  data: L.ArrowDownUp,
  calendar: L.CalendarDays,
  sun: L.Sun,
  moon: L.Moon,
  sliders: L.SlidersHorizontal,
  copy: L.Copy,
  external: L.ArrowUpRight,
  mail: L.Mail,
  user: L.UserRound,
  hotspot: L.RadioTower,
  receipt: L.ReceiptText,
  clock: L.Clock3,
  trash: L.Trash2,
} as const;

export type IconName = keyof typeof ICONS;

/** One icon family (Lucide) at the brand's 1.75 stroke. Icons support labels; they never replace one. */
export function Icon({ name, className = 'h-5 w-5' }: { name: IconName; className?: string }) {
  const C = ICONS[name];
  return <C className={className} strokeWidth={1.75} absoluteStrokeWidth={false} aria-hidden="true" focusable="false" />;
}

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: ReactNode;
  error?: string | null;
  trailing?: ReactNode;
}

/** Labelled input with hint and error wired up for assistive tech. */
export const Field = forwardRef<HTMLInputElement, FieldProps>(function Field(
  { label, hint, error, trailing, id, className = '', ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  return (
    <div className={className}>
      <label htmlFor={inputId} className="label">
        {label}
      </label>
      <div className="relative">
        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={[hintId, errorId].filter(Boolean).join(' ') || undefined}
          className={`input ${trailing ? 'pr-14' : ''}`}
          {...rest}
        />
        {trailing && <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center">{trailing}</div>}
      </div>
      {hint && (
        <p id={hintId} className="hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="error">
          <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
});

export function Notice({
  tone = 'info',
  title,
  children,
  role,
}: {
  tone?: 'info' | 'ok' | 'bad' | 'warm';
  title?: string;
  children: ReactNode;
  role?: 'status' | 'alert';
}) {
  const tones = {
    info: 'bg-info-soft text-ink',
    ok: 'bg-success-soft text-ink',
    bad: 'bg-danger-soft text-ink',
    warm: 'bg-warning-soft text-ink',
  } as const;
  const iconTone = { info: 'text-info', ok: 'text-success', bad: 'text-danger', warm: 'text-warning' }[tone];
  return (
    <div role={role} className={`flex gap-3 rounded-md p-4 text-sm ${tones[tone]}`}>
      <Icon name={tone === 'ok' ? 'check' : tone === 'info' ? 'info' : 'alert'} className={`mt-0.5 h-5 w-5 shrink-0 ${iconTone}`} />
      <div className="min-w-0">
        {title && <p className="font-semibold">{title}</p>}
        <div className={title ? 'mt-0.5 text-muted' : ''}>{children}</div>
      </div>
    </div>
  );
}

export function ProgressBar({ value, label }: { value: number; label: string }) {
  const pct = Math.round(Math.max(0, Math.min(100, value)));
  return (
    <div>
      <div className="mb-1.5 flex justify-between text-sm">
        <span className="font-medium">{label}</span>
        <span className="num text-muted" aria-hidden="true">
          {pct}%
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        className="h-2 overflow-hidden rounded-full bg-raised"
      >
        <div className="h-full w-full rounded-full bg-brand transition-transform duration-base ease-out" style={{ transform: `translateX(${pct - 100}%)` }} />
      </div>
    </div>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
  disabled,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p id={`${id}-l`} className="font-semibold">
          {label}
        </p>
        {description && (
          <p id={`${id}-d`} className="text-sm text-muted">
            {description}
          </p>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-l`}
        aria-describedby={description ? `${id}-d` : undefined}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-8 w-[52px] shrink-0 items-center rounded-full border transition-colors duration-fast ease-out after:absolute after:-inset-x-1 after:-inset-y-[7px] after:content-[''] disabled:opacity-50 ${
          checked ? 'border-transparent bg-brand' : 'border-line-strong bg-raised'
        }`}
      >
        <span
          className={`inline-block h-6 w-6 rounded-full shadow-1 transition-transform duration-fast ease-out ${checked ? 'translate-x-[23px] bg-on-brand' : 'translate-x-[3px] bg-subtle'}`}
        />
      </button>
    </div>
  );
}

/** Visually hidden but announced politely by screen readers. */
export function LiveRegion({ message }: { message: string }) {
  return (
    <p className="sr-only" role="status" aria-live="polite">
      {message}
    </p>
  );
}

/** Money, styled per the brand: smaller top-aligned currency sign, muted cents, tabular figures. */
export function Amount({
  value,
  per,
  size = 'md',
  className = '',
  hideZeroCents = false,
}: {
  value: number;
  per?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  hideZeroCents?: boolean;
}) {
  const neg = value < 0;
  const [whole, cents] = Math.abs(value).toFixed(2).split('.');
  const wholeFmt = Number(whole).toLocaleString('en-US');
  const showCents = !(hideZeroCents && cents === '00');
  const sizes = {
    sm: { fig: 'text-[22px] leading-7 tracking-[-0.015em]', sign: 'text-[13px] mt-[3px]', cents: 'text-[14px]' },
    md: { fig: 'text-[30px] leading-9 tracking-[-0.025em]', sign: 'text-[16px] mt-[5px]', cents: 'text-[17px]' },
    lg: { fig: 'text-amount', sign: 'text-[20px] mt-[5px]', cents: 'text-[22px]' },
    xl: { fig: 'text-[56px] leading-[56px] tracking-[-0.04em]', sign: 'text-[24px] mt-[6px]', cents: 'text-[26px]' },
  }[size];
  const spoken = `${neg ? 'minus ' : ''}$${wholeFmt}${showCents ? `.${cents}` : ''}${per ? ` ${per.replace('/', 'per ')}` : ''}`;
  return (
    <span className={`num inline-flex items-start font-display font-bold ${className}`}>
      <span className="sr-only">{spoken}</span>
      <span aria-hidden="true" className="inline-flex items-start">
        {neg && <span className={sizes.fig}>−</span>}
        <span className={`${sizes.sign} mr-[1px] leading-none`}>$</span>
        <span className={sizes.fig}>{wholeFmt}</span>
        {showCents && (
          <span className={`${sizes.cents} mt-[2px] leading-none text-subtle`}>
            <span className="-mx-[0.14em]">.</span>
            {cents}
          </span>
        )}
        {per && <span className="ml-1 self-end pb-[3px] font-sans text-sm font-medium tracking-normal text-muted">{per}</span>}
      </span>
    </span>
  );
}

/** Content-shaped placeholder; pair it with a polite "Loading" message for screen readers. */
export function Skeleton({ className = '' }: { className?: string }) {
  return <span aria-hidden="true" className={`skeleton block ${className}`} />;
}

/** Display figures use tabular digits, whose full-width point looks loose at large sizes: tighten it. */
export function Figure({ value, className = '' }: { value: string; className?: string }) {
  const parts = value.split('.');
  return (
    <span className={`num ${className}`}>
      {parts.map((p, i) => (
        <span key={i}>
          {i > 0 && <span className="-mx-[0.14em]">.</span>}
          {p}
        </span>
      ))}
    </span>
  );
}
