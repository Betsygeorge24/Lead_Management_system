/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#edf7f2",
          500: "#1f7a4d",
          700: "#155137"
        }
      }
    },
  },
  plugins: [],
};
