import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        sage: {
          DEFAULT: '#7FA07F',
          deep: '#5A8A5A',
          light: '#9AB89A',
          50: '#EFF5EF',
        },
        graphite: {
          DEFAULT: '#2C2C2C',
          light: '#4A4A4A',
          muted: '#6B6B6B',
        },
        oat: {
          DEFAULT: '#F2EDE4',
          light: '#F5F1EA',
          card: '#FAF7F1',
          white: '#FDFBF7',
        },
      },
      fontFamily: {
        heading: ['Montserrat', 'system-ui', 'sans-serif'],
        body: ['Roobert', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
export default config;
