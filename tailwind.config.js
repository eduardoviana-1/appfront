/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        background: {
          DEFAULT: '#0f0f14',
          secondary: '#16161d',
          card: '#1c1c26',
          hover: '#22222e'
        },
        brand: {
          blue: '#5b8def',
          purple: '#8b5cf6',
          green: '#34d399',
          yellow: '#fbbf24',
          red: '#f87171'
        }
      }
    },
  },
  plugins: [],
}
