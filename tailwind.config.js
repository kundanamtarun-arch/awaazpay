/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: {
          DEFAULT: '#F8F7F2',
          muted: '#EFECE4',
          surface: '#FFFFFF',
        },
        cream: {
          DEFAULT: '#F8F7F2',
          card: '#FFFFFF',
          muted: '#EFECE4',
        },
        forest: {
          DEFAULT: '#123F32',
          dark: '#0C2C23',
          light: '#1B5746',
          soft: '#EAF2EE',
        },
        emerald: {
          DEFAULT: '#39836A',
          dark: '#2A6752',
          light: '#E6F1EC',
        },
        lime: {
          DEFAULT: '#D8E9B5',
          soft: '#EDF5DC',
          dark: '#B5CE82',
        },
        mint: {
          DEFAULT: '#D8E9B5',
          soft: '#EDF5DC',
        },
        turmeric: {
          DEFAULT: '#D8E9B5',
          dark: '#9AB862',
          light: '#EDF5DC',
        },
        charcoal: {
          DEFAULT: '#202923',
          muted: '#777D76',
          subtle: '#999E98',
        },
        semantic: {
          success: '#2A6E53',
          successBg: '#E6F1EC',
          warning: '#9A6315',
          warningBg: '#F9F1DF',
          error: '#B53838',
          errorBg: '#FBECEC',
          info: '#245E85',
          infoBg: '#EBF3F8',
        },
        borderline: '#E4E2DA',
      },
      fontFamily: {
        sans: [
          '"DM Sans"',
          '"Noto Sans Telugu"',
          '"Noto Sans Devanagari"',
          'system-ui',
          '-apple-system',
          'sans-serif',
        ],
      },
      boxShadow: {
        card: '0 1px 2px rgba(32, 41, 35, 0.04)',
        elevated: '0 10px 28px rgba(18, 63, 50, 0.12)',
        nav: '0 -1px 0 #E4E2DA',
      },
      keyframes: {
        fadeSlideIn: {
          '0%': { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        waveBar: {
          '0%, 100%': { transform: 'scaleY(0.28)' },
          '50%': { transform: 'scaleY(1)' },
        },
      },
      animation: {
        'fade-in': 'fadeSlideIn 180ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'wave-bar': 'waveBar 0.8s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
