/** @type {import('tailwindcss').Config} */
export default {
  content: ['./public/index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Syne', 'sans-serif'],
        body:    ['DM Sans', 'sans-serif'],
      },
      colors: {
        navy: {
          950: '#020817', 900: '#040d1e', 800: '#081430', 700: '#0d2050',
        },
        azure:    { 400: '#38bdf8', 500: '#0ea5e9', 600: '#0284c7' },
        electric: { 400: '#818cf8', 500: '#6366f1', 600: '#4f46e5' },
      },
      boxShadow: {
        'glow-sm': '0 0 20px rgba(56,189,248,0.12)',
        'glow':    '0 0 40px rgba(56,189,248,0.18)',
        'glow-lg': '0 0 80px rgba(56,189,248,0.25)',
        'card':    '0 4px 24px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.06)',
      },
      animation: {
        'float':      'float 6s ease-in-out infinite',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
      },
      keyframes: {
        float: { '0%,100%': { transform:'translateY(0)' }, '50%': { transform:'translateY(-12px)' } },
      },
    },
  },
  plugins: [],
}
