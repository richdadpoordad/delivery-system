/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  darkMode: 'class',          // toggled by adding/removing 'dark' on <html>
  theme: {
    extend: {
      colors: {
        // Pure black / white accent system
        accent: {
          DEFAULT: '#000000',       // light mode: black accent
          light:   '#f5f5f5',       // light mode: subtle bg
          muted:   '#6b7280',       // light mode: muted text
        },
      },
      fontFamily: {
        sans:    ['var(--font-inter)',    'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['var(--font-poppins)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono:    ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      boxShadow: {
        'bw':    '0 4px 20px 0 rgba(0,0,0,0.08)',
        'bw-md': '0 8px 32px 0 rgba(0,0,0,0.12)',
        'bw-lg': '0 16px 48px 0 rgba(0,0,0,0.16)',
        'bw-dark':    '0 4px 20px 0 rgba(0,0,0,0.5)',
        'bw-dark-lg': '0 16px 48px 0 rgba(0,0,0,0.7)',
      },
      animation: {
        'fade-in':    'fadeIn 0.5s ease-in-out both',
        'slide-up':   'slideUp 0.6s ease-out both',
        'slide-down': 'slideDown 0.4s ease-out both',
        'float':      'float 3s ease-in-out infinite',
      },
      keyframes: {
        fadeIn:    { from: { opacity: '0' },                                    to: { opacity: '1' } },
        slideUp:   { from: { opacity: '0', transform: 'translateY(24px)' },    to: { opacity: '1', transform: 'translateY(0)' } },
        slideDown: { from: { opacity: '0', transform: 'translateY(-12px)' },   to: { opacity: '1', transform: 'translateY(0)' } },
        float:     { '0%,100%': { transform: 'translateY(0)' },                '50%': { transform: 'translateY(-10px)' } },
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
};
