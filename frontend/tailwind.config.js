/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#fff7ed',
          500: '#f97316',
          600: '#ea580c',
          900: '#7c2d12'
        }
      },
      boxShadow: {
        soft: '0 8px 20px rgba(15, 23, 42, 0.08)'
      }
    },
  },
  plugins: [],
};
