/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'neon-green': '#00ff00',
        'dark-emerald': '#042f1a',
        'dark-bg': '#0a192f',
      },
      fontFamily: {
        pixel: ['"Press Start 2P"', 'VT323', 'monospace'],
        sans: ['Inter', 'sans-serif'],
      },
      animation: {
        'glitch': 'glitch 1s linear infinite',
        'scanline': 'scanline 10s linear infinite',
        'blink': 'blink 1s step-end infinite',
        'ticker': 'ticker 25s linear infinite',
      },
      keyframes: {
        glitch: {
          '2%, 64%': {
            transform: 'translate(2px,0) skew(0deg)'
          },
          '4%, 60%': {
            transform: 'translate(-2px,0) skew(0deg)'
          },
          '62%': {
            transform: 'translate(0,0) skew(5deg)' 
          },
        },
        scanline: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' }
        },
        ticker: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' }
        },
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0' }
        }
      }
    },
  },
  plugins: [],
}
