/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Syne', 'sans-serif'],
        body: ['DM Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        ink: {
          950: '#0a0c10',
          900: '#0f1117',
          800: '#161b24',
          700: '#1e2533',
          600: '#2a3344',
        },
        slate: {
          750: '#2d3a4f',
        },
        cyan: {
          glow: '#00e5ff',
        },
        amber: {
          glow: '#ffab00',
        },
      },
    },
  },
  plugins: [],
}
