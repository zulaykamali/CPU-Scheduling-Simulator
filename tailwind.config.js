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
        'navy-bg': '#09090B',
        'navy-surface': '#111114',
        'navy-hover': '#18181B',
        'navy-border': '#27272A',
        'brand-blue': '#3B82F6',
        'brand-blue-hover': '#2563EB',
        'brand-slate': '#71717A',
        'text-primary': '#FAFAFA',
        'text-secondary': '#A1A1AA'
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace']
      }
    }
  },
  plugins: []
};
