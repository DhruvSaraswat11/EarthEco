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
        "bg-dark": "#1B1F1C",
        "bg-paper": "#F2EFE6",
        card: "#E8E2D0",
        "trace-green": "#7CB342",
        copper: "#C9622A",
        moss: "#3A4A3F",
        "text-dark": "#1B1F1C",
        "text-light": "#F2EFE6",
        "text-muted": "#6B6F63",
        border: "#D6CFB8",
      },
      fontFamily: {
        grotesk: ["Space Grotesk", "sans-serif"],
        inter: ["Inter", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
