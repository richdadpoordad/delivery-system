const defaultColors = require('tailwindcss/colors');

/**
 * Berry Delivery design tokens.
 *
 * Every colour is a CSS variable channel triple (`r g b`) so the same utility
 * flips correctly in dark mode — components never hardcode hex values.
 * `darkMode: 'class'` matches ThemeContext, which toggles `.dark` on <html>.
 *
 * @type {import('tailwindcss').Config}
 */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Brand — primary actions, links, active navigation.
        berry: {
          DEFAULT: 'rgb(var(--berry) / <alpha-value>)',
          hover: 'rgb(var(--berry-hover) / <alpha-value>)',
          soft: 'rgb(var(--berry-soft) / <alpha-value>)',
          ink: 'rgb(var(--berry-ink) / <alpha-value>)',
        },
        // Secondary — verified/delivered/money highlights.
        leaf: {
          DEFAULT: 'rgb(var(--leaf) / <alpha-value>)',
          soft: 'rgb(var(--leaf-soft) / <alpha-value>)',
          ink: 'rgb(var(--leaf-ink) / <alpha-value>)',
        },
        // Accent — offers and ratings only. `...-300` etc. still resolve to
        // Tailwind's amber scale for legacy usage.
        amber: {
          ...defaultColors.amber,
          DEFAULT: 'rgb(var(--amber) / <alpha-value>)',
          soft: 'rgb(var(--amber-soft) / <alpha-value>)',
          ink: 'rgb(var(--amber-ink) / <alpha-value>)',
        },
        // Surfaces.
        surface: {
          DEFAULT: 'rgb(var(--surface) / <alpha-value>)',
          card: 'rgb(var(--card) / <alpha-value>)',
          sunken: 'rgb(var(--sunken) / <alpha-value>)',
        },
        line: {
          DEFAULT: 'rgb(var(--line) / <alpha-value>)',
          strong: 'rgb(var(--line-strong) / <alpha-value>)',
        },
        // Text.
        ink: {
          DEFAULT: 'rgb(var(--ink) / <alpha-value>)',
          muted: 'rgb(var(--ink-muted) / <alpha-value>)',
          faint: 'rgb(var(--ink-faint) / <alpha-value>)',
        },
        // Third-party brand mark (Google). Not themeable by definition, so it is
        // tokenised here rather than inlined as hex inside a component.
        google: {
          blue: '#4285F4',
          green: '#34A853',
          yellow: '#FBBC05',
          red: '#EA4335',
        },
        // Semantic states.
        success: {
          DEFAULT: 'rgb(var(--success) / <alpha-value>)',
          soft: 'rgb(var(--success-soft) / <alpha-value>)',
        },
        warning: {
          DEFAULT: 'rgb(var(--warning) / <alpha-value>)',
          soft: 'rgb(var(--warning-soft) / <alpha-value>)',
          ink: 'rgb(var(--warning-ink) / <alpha-value>)',
        },
        danger: {
          DEFAULT: 'rgb(var(--danger) / <alpha-value>)',
          soft: 'rgb(var(--danger-soft) / <alpha-value>)',
        },
        info: {
          DEFAULT: 'rgb(var(--info) / <alpha-value>)',
          soft: 'rgb(var(--info-soft) / <alpha-value>)',
        },
      },
      fontFamily: {
        // One family for the whole product; includes the Ethiopic subset.
        sans: ['var(--font-noto)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['var(--font-noto)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgb(16 24 40 / 0.04), 0 8px 24px -12px rgb(16 24 40 / 0.12)',
        lift: '0 2px 4px rgb(122 28 68 / 0.18), 0 10px 28px -12px rgb(122 28 68 / 0.4)',
        overlay: '0 24px 64px -24px rgb(16 24 40 / 0.35)',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out both',
        'slide-up': 'slideUp 0.6s ease-out both',
        'slide-down': 'slideDown 0.4s ease-out both',
        float: 'float 3s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: { from: { opacity: '0' }, to: { opacity: '1' } },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(24px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        slideDown: {
          from: { opacity: '0', transform: 'translateY(-12px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
      screens: {
        xs: '475px',
        sm: '640px',
        md: '768px',
        lg: '1024px',
        xl: '1280px',
        '2xl': '1536px',
      },
      spacing: {
        'safe-top': 'env(safe-area-inset-top)',
        'safe-bottom': 'env(safe-area-inset-bottom)',
        'safe-left': 'env(safe-area-inset-left)',
        'safe-right': 'env(safe-area-inset-right)',
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
    function ({ addUtilities }) {
      addUtilities({
        '.safe-top': { paddingTop: 'env(safe-area-inset-top)' },
        '.safe-bottom': { paddingBottom: 'env(safe-area-inset-bottom)' },
        '.safe-left': { paddingLeft: 'env(safe-area-inset-left)' },
        '.safe-right': { paddingRight: 'env(safe-area-inset-right)' },
        '.safe-area-pb': { paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' },
        '.touch-manipulation': { touchAction: 'manipulation' },
      });
    },
  ],
};
