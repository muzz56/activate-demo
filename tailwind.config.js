/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#121433',
        surface: '#191C44',
        raised: '#20245A',
        line: '#2E3270',
        ink: '#ECEBFF',
        muted: '#A4A7D8',
        accent: { DEFAULT: '#B9A7FF', strong: '#8F78FF', deep: '#5B45E0' },
        sky: '#7FD8FF',
        warm: '#FFC857',
        ok: '#7BE0AE',
        bad: '#FF9AA8',
      },
      fontFamily: {
        sans: ['"Bricolage Grotesque"', '"Avenir Next"', '"Segoe UI"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      screens: { xs: '400px' },
      keyframes: {
        rise: { '0%': { opacity: 0, transform: 'translateY(8px)' }, '100%': { opacity: 1, transform: 'none' } },
        pop: { '0%': { transform: 'scale(.6)', opacity: 0 }, '60%': { transform: 'scale(1.08)', opacity: 1 }, '100%': { transform: 'scale(1)' } },
      },
      animation: { rise: 'rise .35s ease-out both', pop: 'pop .5s ease-out both' },
    },
  },
  plugins: [],
};
