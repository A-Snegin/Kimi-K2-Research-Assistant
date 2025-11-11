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
        background: "var(--background)",
        foreground: "var(--foreground)",
        'gradient-1': '#3EAE2C',
        'gradient-2': '#00A65B',
        'gradient-3': '#009B85',
        'gradient-4': '#008EA8',
        'gradient-5': '#007EBD',
        'gradient-6': '#006CC1',
        'surface': 'var(--surface)',
        'surface-elevated': 'var(--surface-elevated)',
        'border-custom': 'var(--border)',
        'border-light': 'var(--border-light)',
        'text-primary': 'var(--text-primary)',
        'text-secondary': 'var(--text-secondary)',
        'text-muted': 'var(--text-muted)',
      },
      backgroundImage: {
        'gradient-primary': 'var(--gradient-primary)',
        'gradient-accent': 'var(--gradient-accent)',
        'gradient-full': 'var(--gradient-full)',
        'gradient-surface': 'var(--gradient-surface)',
        'gradient-bg': 'var(--gradient-bg)',
      },
      backdropBlur: {
        'xs': '2px',
      },
      boxShadow: {
        'glow': '0 8px 32px rgba(0, 0, 0, 0.4)',
        'glow-green': '0 8px 25px rgba(62, 174, 44, 0.4)',
      },
    },
  },
  plugins: [],
};
export default config;
