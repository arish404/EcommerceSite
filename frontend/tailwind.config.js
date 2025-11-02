/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Custom color palette for T-shirt store
        base: '#FCF9EA',      // Soft warm background
        accent: '#BADFDB',    // Teal accent for nav/footer
        primary: '#FFA4A4',   // Coral primary for buttons/CTAs
        secondary: '#FFBDBD', // Lighter coral for hover states
      }
    },
  },
  plugins: [],
}
