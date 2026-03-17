import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        'td-red': '#dc4c3e',
        'td-red-hover': '#c53727',
        'td-sidebar': '#fafafa',
        'td-hover': '#f0f0f0',
        'td-border': '#f0f0f0',
        'td-text': '#202020',
        'td-text-light': '#666666',
      }
    },
  },
  plugins: [],
};
export default config;
