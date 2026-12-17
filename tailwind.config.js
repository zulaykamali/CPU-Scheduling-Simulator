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
        'navy-bg': '#0F172A',
        'navy-surface': '#1E293B',
        'navy-hover': '#334155',
        'navy-border': '#334155',
        'brand-blue': '#2563EB',
        'brand-blue-hover': '#1D4ED8',
        'brand-slate': '#64748B',
        'text-primary': '#F8FAFC',
        'text-secondary': '#94A3B8'
      },
      fontFamily: {
        sans: ['Poppins', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace']
      }
    }
  },
  plugins: []
};
