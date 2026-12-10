/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./entrypoints/**/*.{html,ts,tsx}", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        labour: {
          green: "#176b4d",
          ink: "#18231f",
          canvas: "#f5f7f4",
        },
      },
    },
  },
  plugins: [],
};
