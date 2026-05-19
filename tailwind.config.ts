import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FAF8F5',
          100: '#EFEAE4',
          200: '#E0D8CF',
        },
        tan: {
          400: '#A68A69',
          500: '#8C7057',
        },
        'sky-blue': {
          100: '#AECAE8',
          200: '#7A90A8',
          300: '#48596B',
        },
        coral: {
          400: '#FF6B6B',
          500: '#FF5252',
          600: '#E53935',
        },
        blush: {
          100: '#FFE4E1',
          300: '#F48FB1',
        },
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #FF6B6B 0%, #FF8E53 50%, #FF6B9D 100%)',
        'coastal-gradient': 'linear-gradient(135deg, #AECAE8 0%, #7A90A8 100%)',
        'card-glass': 'linear-gradient(135deg, rgba(255,255,255,0.35) 0%, rgba(255,255,255,0.1) 100%)',
        'hero-gradient': 'linear-gradient(160deg, #EFEAE4 0%, #AECAE8 50%, #FFE4E1 100%)',
      },
      fontFamily: {
        serif: ['"Times New Roman"', 'Georgia', 'serif'],
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      boxShadow: {
        'glass': '0 8px 32px rgba(72, 89, 107, 0.12)',
        'coral': '0 8px 32px rgba(255, 107, 107, 0.2)',
        'card': '0 4px 24px rgba(72, 89, 107, 0.08)',
      },
      animation: {
        'shimmer': 'shimmer 1.5s infinite',
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'pulse-soft': 'pulseSoft 2s infinite',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.6' },
        },
      },
      screens: {
        xs: '375px',
      },
    },
  },
  plugins: [],
}

export default config
