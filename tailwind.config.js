/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      // One family per weight, named the same on iOS (PostScript name) and Android (expo-font family), so fontWeight is never needed.
      fontFamily: {
        sans: ["Roboto-Regular"],
        "sans-medium": ["Roboto-Medium"],
        "sans-bold": ["Roboto-Bold"],
      },
    },
  },
  plugins: [],
};
