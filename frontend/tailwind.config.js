/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f4fbf8",
          100: "#d9f2e7",
          200: "#b4e5d0",
          300: "#81d1b1",
          400: "#4eb78d",
          500: "#2b9a71",
          600: "#1f7b5a",
          700: "#1b6249",
          800: "#194d3b",
          900: "#163f31"
        },
        ink: "#14221c",
        mist: "#f7f6f2",
        sand: "#efe6d8"
      },
      fontFamily: {
        display: ["Poppins", "sans-serif"],
        body: ["Manrope", "sans-serif"]
      },
      boxShadow: {
        panel: "0 18px 50px rgba(20, 34, 28, 0.10)"
      }
    },
  },
  plugins: [],
};
