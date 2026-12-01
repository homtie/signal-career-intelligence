/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        plum: {
          950: '#0d0a12',
          900: '#14101c',
          850: '#1a1524',
          800: '#221c2e',
          750: '#2a2238',
          700: '#352b46',
          600: '#493c5f',
        },
        charcoal: {
          950: '#0a090d',
          900: '#111016',
          850: '#17151d',
          800: '#1e1c26',
          700: '#2d2a38',
        },
        rose: {
          200: '#f1cfd6',
          300: '#e6b1bc',
          400: '#d88c9a',
          500: '#c47282',
          600: '#a75767',
          900: '#3a1b23',
        },
        lavender: {
          200: '#e7e0f2',
          300: '#d4cae6',
          400: '#b8a8d8',
          500: '#9985c2',
          600: '#7b67a8',
          900: '#28203c',
        },
        ink: {
          primary: '#f3efe9',
          secondary: '#b8b0be',
          muted: '#7f778a',
        },
        sage: {
          400: '#7cc4a0',
          500: '#5da883',
        },
        ochre: {
          400: '#ddb26b',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        serif: ['Instrument Serif', 'Newsreader', 'Georgia', 'serif'],
        editorial: ['Newsreader', 'Georgia', 'serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderColor: {
        hairline: 'rgba(216, 140, 154, 0.14)',
        'hairline-strong': 'rgba(216, 140, 154, 0.28)',
        'lavender-line': 'rgba(184, 168, 216, 0.16)',
      },
    },
  },
  plugins: [],
};
