/** Every colour and font comes from the Nimbus tokens in src/theme/tokens.css; radii and motion
 *  come from Activate's own component layer in src/theme/activate.css. Tailwind only maps names
 *  onto those variables, so light and dark switch with [data-theme] and opacity modifiers work. */
const v = (name) => `color-mix(in srgb, var(--nb-${name}) calc(<alpha-value> * 100%), transparent)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: v('bg'),
        surface: v('surface'),
        raised: v('raised'),
        sunken: v('sunken'),
        line: { DEFAULT: v('line'), strong: v('line-strong') },
        ink: v('ink'),
        muted: v('muted'),
        subtle: v('subtle'),
        brand: { DEFAULT: v('brand'), pressed: v('brand-pressed'), text: v('brand-text'), soft: v('brand-soft'), hover: v('flare-400') },
        'on-brand': v('on-brand'),
        inverse: v('inverse'),
        'on-inverse': v('on-inverse'),
        selected: v('selected'),
        success: { DEFAULT: v('success'), soft: v('success-soft') },
        warning: { DEFAULT: v('warning'), soft: v('warning-soft') },
        danger: { DEFAULT: v('danger'), soft: v('danger-soft') },
        info: { DEFAULT: v('info'), soft: v('info-soft') },
      },
      fontFamily: {
        sans: ['var(--nb-font-text)'],
        display: ['var(--nb-font-display)'],
        mono: ['var(--nb-font-mono)'],
      },
      fontSize: {
        caption: ['0.75rem', { lineHeight: '1rem', letterSpacing: '0.01em', fontWeight: '500' }],
        small: ['0.875rem', { lineHeight: '1.25rem' }],
        body: ['1rem', { lineHeight: '1.5rem' }],
        h3: ['1.0625rem', { lineHeight: '1.5rem', fontWeight: '600' }],
        h2: ['1.375rem', { lineHeight: '1.75rem', letterSpacing: '-0.015em', fontWeight: '700' }],
        title: ['1.875rem', { lineHeight: '2.25rem', letterSpacing: '-0.025em', fontWeight: '700' }],
        display: ['2.5rem', { lineHeight: '2.75rem', letterSpacing: '-0.03em', fontWeight: '700' }],
        // Editorial headline: plan names, prices and page heroes.
        headline: ['clamp(2.25rem, 1.55rem + 2.9vw, 3.75rem)', { lineHeight: '1', letterSpacing: '-0.045em', fontWeight: '700' }],
        mega: ['clamp(3rem, 2rem + 4.4vw, 5.5rem)', { lineHeight: '0.92', letterSpacing: '-0.055em', fontWeight: '700' }],
        amount: ['2.75rem', { lineHeight: '2.75rem', letterSpacing: '-0.035em', fontWeight: '700' }],
      },
      borderRadius: {
        xs: 'var(--ac-radius-xs)',
        sm: 'var(--ac-radius-sm)',
        md: 'var(--ac-radius-md)',
        lg: 'var(--ac-radius-lg)',
        xl: 'var(--ac-radius-xl)',
        // Activate has no pills: what was a pill is now a small-radius control.
        pill: 'var(--ac-radius-control)',
      },
      boxShadow: {
        1: 'var(--nb-shadow-1)',
        2: 'var(--nb-shadow-2)',
        3: 'var(--nb-shadow-3)',
        focus: 'var(--nb-focus-ring)',
      },
      transitionTimingFunction: { out: 'var(--ac-ease)' },
      transitionDuration: { fast: '150ms', base: '200ms', slow: '250ms' },
      screens: { xs: '400px' },
      keyframes: {
        enter: { '0%': { opacity: 0, transform: 'translateY(8px)' }, '100%': { opacity: 1, transform: 'none' } },
        fade: { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
      },
      animation: {
        enter: 'enter 220ms var(--ac-ease) both',
        fade: 'fade 180ms var(--ac-ease) both',
      },
    },
  },
  plugins: [],
};
