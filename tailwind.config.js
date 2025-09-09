/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all files that contain Nativewind classes.
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: "#D2812F",   // Orange you’re using
        secondary: "#C0D6FB", // Light blue background
        accent: "#2F58D2",    // Example: deep blue (adjust as needed)
        success: "#059669",   // Emerald
        warning: "#D97706",   // Amber
        danger: "#EF4444",    // Red
        neutral: "#404c5c",   // Slate
      },
    },
  },
  plugins: [],
}
