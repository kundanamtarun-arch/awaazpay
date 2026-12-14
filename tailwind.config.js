/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#145C42',
          dark: '#0E422F',
          light: '#1C7856',
          soft: '#EAF3EE',
        },
        emerald: {
          DEFAULT: '#20A46B',
          dark: '#188556',
          light: '#E7F7EF',
        },
        cream: {
          DEFAULT: '#F7F8F3',
          card: '#FFFFFF',
          muted: '#EEF1E8',
        },
        turmeric: {
          DEFAULT: '#F2C94C',
          dark: '#D4A827',
          light: '#FDF6DC',
        },
        charcoal: {
          DEFAULT: '#202923',
          muted: '#5A675E',
          subtle: '#7D8B82',
        },
        borderline: '#E2E7DC',
      },
      fontFamily: {
        sans: [
          '"Plus Jakarta Sans"',
          '"Noto Sans Telugu"',
          '"Noto Sans Devanagari"',
          'system-ui',
          'sans-serif',
        ],
      },
      boxShadow: {
        card: '0 2px 12px rgba(20, 92, 66, 0.06)',
        soft: '0 8px 24px rgba(20, 92, 66, 0.08)',
      },
      keyframes: {
        pulseRing: {
          '0%': { transform: 'scale(0.95)', opacity: '0.75' },
          '70%': { transform: 'scale(1.35)', opacity: '0' },
          '100%': { transform: 'scale(1.35)', opacity: '0' },
        },
        waveBar: {
          '0%, 100%': { transform: 'scaleY(0.35)' },
          '50%': { transform: 'scaleY(1)' },
        },
      },
      animation: {
        'pulse-ring': 'pulseRing 1.6s cubic-bezier(0.24, 0, 0.38, 1) infinite',
        'wave-bar': 'waveBar 0.9s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
