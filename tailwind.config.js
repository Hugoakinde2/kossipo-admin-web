/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        kossipo: {
          bg: "#0F172A",
          surface: "#1E293B",
          surfaceAlt: "#293548",
          border: "#334155",
          gold: "#E7A83C",
          jade: "#22C55E",
          red: "#EF4444",
          vip: "#A855F7",
        },
      },
      fontFamily: {
        display: ["Sora", "sans-serif"],
        body: ["Inter", "sans-serif"],
      },
    },
  },
  plugins: [],
};
