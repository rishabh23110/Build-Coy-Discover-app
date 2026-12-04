/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#292634', muted: '#8b8793', violet: '#7256d8', blush: '#f7e8e8', cream: '#faf8f6',
      },
      fontFamily: { sans: ['DM Sans', 'sans-serif'], display: ['Manrope', 'sans-serif'] },
      boxShadow: { card: '0 24px 70px rgba(48, 35, 67, 0.14)', soft: '0 12px 32px rgba(48, 35, 67, 0.08)' },
      animation: { float: 'float 6s ease-in-out infinite' },
      keyframes: { float: { '0%, 100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-8px)' } } },
    },
  },
  plugins: [],
}
