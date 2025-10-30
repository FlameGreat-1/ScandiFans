/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./utils/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        Lato: ["Lato", "sans-serif"],
        PlayfairDisplay: ["Playfair Display", "sans-serif"]
      },
      colors: {
        main: "#D6BFA7" // You can change this hex value to your desired main color
      }
    },
  },
  plugins: [],
}

