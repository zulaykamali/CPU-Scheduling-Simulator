/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.js'
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'navy-bg': '#070B14',
        'navy-surface': '#0F172A',
        'navy-hover': '#1E293B',
        'navy-border': '#1E293B',
        'brand-blue': '#2563EB',
        'brand-blue-hover': '#1D4ED8',
        'brand-slate': '#64748B',
        'text-primary': '#F8FAFC',
        'text-secondary': '#94A3B8'
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'sans-serif'],
        display: ['Space Grotesk', 'Plus Jakarta Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace']
      }
    }
  },
  plugins: []
};
