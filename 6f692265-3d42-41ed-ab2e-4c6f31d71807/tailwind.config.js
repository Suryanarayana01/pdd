
/** @type {import('tailwindcss').Config} */
export default {
  content: [
  './index.html',
  './src/**/*.{js,ts,jsx,tsx}'
],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: '#3B82F6',
          blueLight: '#60A5FA',
          teal: '#14B8A6',
          tealLight: '#2DD4BF',
          dark: '#0F172A',
          slate: '#64748B',
          surface: '#F8FAFC',
          surfaceDark: '#F1F5F9',
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        'glass': '0 4px 30px rgba(59, 130, 246, 0.1)',
        'soft': '0 10px 25px -5px rgba(59, 130, 246, 0.05), 0 8px 10px -6px rgba(59, 130, 246, 0.01)',
      }
    },
  },
  plugins: [],
}
