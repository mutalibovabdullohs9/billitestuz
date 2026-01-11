/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        billi: {
          primary: "#0D47A1",
          primaryLight: "#1976D2",
          accent: "#FFC107",
          sky: "#E3F2FD",
          dark: "#0B2E6E"
        }
      }
    },
  },
  plugins: [],
}
