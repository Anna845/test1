/**
 * Tailwind-конфигурация с фирменными цветами MotivUp.
 * Акцент: teal-600 (#0d9488), hover: teal-700 (#0f766e).
 * Также определяем CSS-переменные Telegram с fallback на наши цвета,
 * чтобы в тёмной теме TG приложение выглядело нативно.
 */
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0fdfa',
          100: '#ccfbf1',
          500: '#14b8a6',
          600: '#0d9488',
          700: '#0f766e',
          800: '#115e59',
        },
      },
      borderRadius: {
        card: '18px',
      },
      boxShadow: {
        soft: '0 4px 16px rgba(15, 118, 110, 0.08)',
      },
    },
  },
  plugins: [],
};