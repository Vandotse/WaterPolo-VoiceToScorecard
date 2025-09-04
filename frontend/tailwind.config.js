/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'waterpolo-blue': '#1e40af',
        'waterpolo-white': '#f8fafc',
      }
    },
  },
  plugins: [],
}
