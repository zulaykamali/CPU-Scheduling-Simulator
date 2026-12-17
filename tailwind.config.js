/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.js'
  ],
  theme: {
    extend: {
      colors: {
        'nb-paper': '#FAF7F0',
        'nb-cream': '#F3EFE4',
        'nb-ink': '#09090B',
        'nb-yellow': '#FFE14D',
        'nb-blue': '#60A5FA',
        'nb-mint': '#4ADE80',
        'nb-coral': '#FB7185',
        'nb-lavender': '#C084FC'
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'sans-serif'],
        display: ['Space Grotesk', 'Plus Jakarta Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace']
      },
      boxShadow: {
        'nb-sm': '2px 2px 0px #09090B',
        'nb': '4px 4px 0px #09090B',
        'nb-lg': '6px 6px 0px #09090B'
      }
    }
  },
  plugins: []
};
