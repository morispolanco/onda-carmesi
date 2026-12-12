import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        studio: { 950: "#100c0c", 900: "#181212", 800: "#241b1b", 700: "#332626", 600: "#4a3737" },
        carmesi: { 400: "#e05d6f", 500: "#c43b4e", 600: "#9e2a3b", 700: "#781d2b" },
        ambar: { 300: "#f5cb86", 400: "#e8ae54", 500: "#d4902c", 600: "#a86d19" },
        marfil: "#f6ede4"
      }
    }
  },
  plugins: []
};
export default config;
