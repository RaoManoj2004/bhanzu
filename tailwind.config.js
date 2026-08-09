/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Nunito', 'sans-serif'],
      },
      colors: {
        math: {
          DEFAULT: '#EF5A28',
          dark: '#D0471A',
          light: '#FFF0EC',
        },
        english: {
          DEFAULT: '#2F6BE0',
          dark: '#1D4ED8',
          light: '#EFF6FF',
        }
      }
    },
  },
  plugins: [],
}
