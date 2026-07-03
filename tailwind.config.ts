import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: "#0B1F3A",
        saffron: "#F5821F",
        green: "#0F9D45",
        magenta: "#E91E63",
        gold: "#F5A623",
        sky: "#29ABE2",
        "off-white": "#FAFAFA",
        slate: "#4A5568",
      },
      fontFamily: {
        heading: ["var(--font-playfair)", "serif"],
        body: ["var(--font-poppins)", "sans-serif"],
      },
      boxShadow: {
        card: "0 4px 20px -2px rgba(11, 31, 58, 0.08)",
        "card-hover": "0 10px 30px -4px rgba(11, 31, 58, 0.16)",
      },
      letterSpacing: {
        brand: "0.18em",
      },
    },
  },
  plugins: [],
};

export default config;
