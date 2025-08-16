/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./App.tsx",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Space Grotesk"', 'sans-serif'],
      },
      colors: {
        'background': '#0D1117',
        'surface': '#161B22',
        'primary': '#FFFFFF',
        'secondary': '#8B949E',
        'accent-blue': '#58A6FF',
        'accent-purple': '#A371F7',
        'glass': 'rgba(255, 255, 255, 0.1)',
      }
    },
  },
  plugins: [],
}
