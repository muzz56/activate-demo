'use client';

import { useId } from 'react';

export type CameraStyle = 'island' | 'triple' | 'pill' | 'strip' | 'solo';

const CAMERA: Record<string, CameraStyle> = {
  'lumio-one': 'island',
  'lumio-one-pro': 'triple',
  'vela-5': 'pill',
  'vela-5-plus': 'pill',
  'kestrel-fold': 'strip',
  'orra-s': 'solo',
};

function luminance(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function Lens({ cx, cy, r, light }: { cx: number; cy: number; r: number; light: boolean }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={light ? '#D2C9C2' : '#100E0D'} />
      <circle cx={cx} cy={cy} r={r * 0.72} fill="#080706" />
      <circle cx={cx} cy={cy} r={r * 0.42} fill="#2A2421" />
      <circle cx={cx - r * 0.22} cy={cy - r * 0.22} r={r * 0.14} fill="#fff" opacity=".35" />
    </g>
  );
}

function Camera({ style, x, y, light }: { style: CameraStyle; x: number; y: number; light: boolean }) {
  const plate = light ? 'rgba(0,0,0,.08)' : 'rgba(255,255,255,.08)';
  switch (style) {
    case 'island':
      return (
        <g>
          <rect x={x} y={y} width="30" height="30" rx="9" fill={plate} />
          <Lens cx={x + 9.5} cy={y + 9.5} r={5.6} light={light} />
          <Lens cx={x + 9.5} cy={y + 21} r={5.6} light={light} />
          <circle cx={x + 22} cy={y + 9} r="2" fill={light ? '#fff' : '#F0EBE7'} opacity=".8" />
        </g>
      );
    case 'triple':
      return (
        <g>
          <rect x={x} y={y} width="34" height="34" rx="10" fill={plate} />
          <Lens cx={x + 10} cy={y + 10} r={6.4} light={light} />
          <Lens cx={x + 10} cy={y + 24} r={6.4} light={light} />
          <Lens cx={x + 23.5} cy={y + 17} r={6.4} light={light} />
          <circle cx={x + 25} cy={y + 6} r="1.8" fill="#fff" opacity=".7" />
        </g>
      );
    case 'pill':
      return (
        <g>
          <rect x={x} y={y} width="16" height="36" rx="8" fill={plate} />
          <Lens cx={x + 8} cy={y + 9} r={5.4} light={light} />
          <Lens cx={x + 8} cy={y + 23} r={5.4} light={light} />
          <circle cx={x + 8} cy={y + 32} r="1.6" fill="#fff" opacity=".7" />
        </g>
      );
    case 'strip':
      return (
        <g>
          <rect x={x} y={y} width="16" height="44" rx="8" fill={plate} />
          <Lens cx={x + 8} cy={y + 9} r={5} light={light} />
          <Lens cx={x + 8} cy={y + 22} r={5} light={light} />
          <Lens cx={x + 8} cy={y + 35} r={5} light={light} />
        </g>
      );
    default:
      return (
        <g>
          <Lens cx={x + 11} cy={y + 11} r={9} light={light} />
          <circle cx={x + 25} cy={y + 6} r="1.8" fill="#fff" opacity=".7" />
        </g>
      );
  }
}

/**
 * Product illustration for a fictional phone: the back in the chosen finish,
 * with the front peeking out behind it. Drawn per model so each phone looks like itself.
 */
export function PhoneRender({ deviceId, color, fold, className = 'h-48 w-auto' }: { deviceId: string; color: string; fold?: boolean; className?: string }) {
  const uid = useId().replace(/:/g, '');
  const light = luminance(color) > 0.45;
  const style = CAMERA[deviceId] ?? 'island';
  const bw = fold ? 100 : 76;
  const bx = fold ? 58 : 70;
  return (
    <svg viewBox="0 0 170 200" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`sheen-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity={light ? 0.35 : 0.16} />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity={light ? 0.08 : 0.22} />
        </linearGradient>
        <linearGradient id={`screen-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#272321" />
          <stop offset="1" stopColor="#151312" />
        </linearGradient>
      </defs>
      <ellipse cx="96" cy="190" rx="62" ry="5" fill="#000" opacity=".18" />
      {/* Front, behind */}
      <g transform="rotate(-6 50 100)">
        <rect x="14" y="18" width="74" height="156" rx="15" fill={color} />
        <rect x="16.5" y="20.5" width="69" height="151" rx="12.5" fill={`url(#screen-${uid})`} />
        <rect x="41" y="25" width="20" height="5" rx="2.5" fill="#000" />
        <text x="51" y="64" textAnchor="middle" fill="#F7F2EE" fontSize="17" fontWeight="700" fontFamily="var(--nb-font-display)" letterSpacing="-0.5">
          10:08
        </text>
        <text x="51" y="76" textAnchor="middle" fill="#B5ACA6" fontSize="5.5" fontFamily="var(--nb-font-text)">
          Tuesday, March 3
        </text>
        <rect x="25" y="138" width="52" height="16" rx="8" fill="#FF5A36" opacity=".9" />
        <rect x="38" y="164" width="26" height="2" rx="1" fill="#F7F2EE" opacity=".5" />
      </g>
      {/* Back, in front */}
      <g>
        <rect x={bx} y="26" width={bw} height="160" rx="16" fill={color} />
        <rect x={bx} y="26" width={bw} height="160" rx="16" fill={`url(#sheen-${uid})`} />
        <rect x={bx + 0.75} y="26.75" width={bw - 1.5} height="158.5" rx="15.25" fill="none" stroke={light ? '#000' : '#fff'} strokeOpacity=".12" strokeWidth="1.5" />
        {fold && <line x1={bx + bw / 2} y1="28" x2={bx + bw / 2} y2="184" stroke="#000" strokeOpacity=".18" strokeWidth="1.5" />}
        <Camera style={style} x={bx + 9} y={36} light={light} />
      </g>
    </svg>
  );
}
