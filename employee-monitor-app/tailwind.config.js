/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'sans-serif'] },
      colors: {
        brand: { 50: '#eef2ff', 500: '#ecececff', 600: '#4f46e5', 700: '#4338ca' },
      },
    },
  },
  plugins: [],
};
