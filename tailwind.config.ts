import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        bg:      '#0c0c0e',
        surface: '#141417',
        card:    '#1a1a1f',
        border:  '#2a2a32',
        amber:   '#f5a623',
        gold:    '#e8c547',
        text:    '#f0ede8',
        muted:   '#7a7880',
        subtle:  '#3a3840',
      },
      fontFamily: {
        sans:    ['DM Sans', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
      },
      borderRadius: {
        '2xl': '16px',
        '3xl': '24px',
        '4xl': '32px',
      },
      boxShadow: {
        'amber': '0 0 28px rgba(245,166,35,0.3)',
        'amber-lg': '0 0 60px rgba(245,166,35,0.2)',
        'dark': '0 8px 32px rgba(0,0,0,0.5)',
        'dark-lg': '0 24px 64px rgba(0,0,0,0.7)',
      },
    },
  },
  plugins: [],
}

export default config
