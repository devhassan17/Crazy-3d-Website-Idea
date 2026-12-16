/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        stonepaper: '#F7F4EE',
        ink: '#171614',
        mutedink: '#6B645B',
        hairline: '#DED7CB',
        brass: '#9A7B4F',
        aether: {
          obsidian: '#171614',
          surface: '#F7F4EE',
          elevated: '#EFEAE0',
          travertine: '#E7DFD2',
          sand: '#D4C5AE',
          gold: '#9A7B4F',
          'gold-light': '#B89660',
          bronze: '#7C5D3B',
          platinum: '#E5E7EB',
          muted: '#6B645B'
        }
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        display: ['Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace']
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0', transform: 'translateY(4px)' },
          to: { opacity: '1', transform: 'translateY(0)' }
        },
        slideLeft: {
          from: { transform: 'translateX(100%)' },
          to: { transform: 'translateX(0)' }
        }
      },
      animation: {
        fadeIn: 'fadeIn 0.24s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        slideLeft: 'slideLeft 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards'
      }
    },
  },
  plugins: [],
};
