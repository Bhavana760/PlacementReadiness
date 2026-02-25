/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: 'hsl(245, 58%, 51%)',
        'primary-dark': 'hsl(245, 58%, 41%)',
      },
    },
  },
  plugins: [],
}
