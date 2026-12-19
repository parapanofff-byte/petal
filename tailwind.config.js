/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // CSS variables, so light/dark (Telegram theme) swap in one place: see src/index.css
        bg: 'rgb(var(--bg) / <alpha-value>)',
        card: 'rgb(var(--card) / <alpha-value>)',
        ink: 'rgb(var(--ink) / <alpha-value>)',
        muted: 'rgb(var(--muted) / <alpha-value>)',
        line: 'rgb(var(--line) / <alpha-value>)',
        blush: 'rgb(var(--blush) / <alpha-value>)',
        rose: 'rgb(var(--rose) / <alpha-value>)',
        lav: 'rgb(var(--lav) / <alpha-value>)',
        lavdeep: 'rgb(var(--lavdeep) / <alpha-value>)',
        sage: 'rgb(var(--sage) / <alpha-value>)',
        peach: 'rgb(var(--peach) / <alpha-value>)',
      },
      fontFamily: {
        sans: ['"Nunito"', 'ui-rounded', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['"Fraunces"', 'Georgia', 'serif'],
      },
      boxShadow: {
        soft: '0 6px 24px -10px rgb(var(--shadow) / 0.35)',
      },
      keyframes: {
        rise: { from: { transform: 'translateY(100%)' }, to: { transform: 'translateY(0)' } },
        fade: { from: { opacity: 0 }, to: { opacity: 1 } },
        pop: { '0%': { transform: 'scale(.96)', opacity: 0 }, '100%': { transform: 'scale(1)', opacity: 1 } },
      },
      animation: {
        rise: 'rise .28s cubic-bezier(.2,.8,.2,1)',
        fade: 'fade .2s ease-out',
        pop: 'pop .25s ease-out',
      },
    },
  },
  plugins: [],
};
