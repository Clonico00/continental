import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        felt: { DEFAULT: '#0c3b2e', dark: '#06241b', light: '#14523f' },
        card: '#f6f1e4',
        gold: '#e8c15a',
        danger: '#ef6a55',
      },
    },
  },
  plugins: [],
};

export default config;
