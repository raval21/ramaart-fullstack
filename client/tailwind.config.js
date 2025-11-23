/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}", // This tells Tailwind to scan all your React components
  ],
  theme: {
    extend: {
      colors: {
        'brand-primary': '#4A90E2', // A nice blue
        'brand-secondary': '#F5A623', // A warm orange
        'brand-dark': '#333333',
        'brand-light': '#F9F9F9',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'], // A clean, modern font
        serif: ['Merriweather', 'serif'],
      },
    },
  },
  plugins: [],
}