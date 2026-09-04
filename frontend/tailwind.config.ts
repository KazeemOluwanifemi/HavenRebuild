import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./features/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: '#f8f9ff',
          dim: '#cbdbf5',
          bright: '#f8f9ff',
          lowest: '#ffffff',
          low: '#eff4ff',
          container: '#e5eeff',
          high: '#dce9ff',
          highest: '#d3e4fe',
          variant: '#d3e4fe',
        },
        'on-surface': {
          DEFAULT: '#0b1c30',
          variant: '#424751',
        },
        'inverse-surface': '#213145',
        'inverse-on-surface': '#eaf1ff',
        outline: {
          DEFAULT: '#737783',
          variant: '#c2c6d3',
        },
        'surface-tint': '#255dad',
        primary: {
          DEFAULT: '#00346f',
          container: '#004a99',
          fixed: '#d7e2ff',
          'fixed-dim': '#abc7ff',
        },
        'on-primary': {
          DEFAULT: '#ffffff',
          container: '#9bbdff',
          fixed: '#001b3f',
          'fixed-variant': '#00458f',
        },
        'inverse-primary': '#abc7ff',
        secondary: {
          DEFAULT: '#006a61',
          container: '#86f2e4',
          fixed: '#89f5e7',
          'fixed-dim': '#6bd8cb',
        },
        'on-secondary': {
          DEFAULT: '#ffffff',
          container: '#006f66',
          fixed: '#00201d',
          'fixed-variant': '#005049',
        },
        tertiary: {
          DEFAULT: '#323537',
          container: '#494c4e',
          fixed: '#e0e3e5',
          'fixed-dim': '#c4c7c9',
        },
        'on-tertiary': {
          DEFAULT: '#ffffff',
          container: '#babcbe',
          fixed: '#191c1e',
          'fixed-variant': '#444749',
        },
        error: {
          DEFAULT: '#ba1a1a',
          container: '#ffdad6',
        },
        'on-error': {
          DEFAULT: '#ffffff',
          container: '#93000a',
        },
        warning: {
          DEFAULT: '#b45309',
          container: '#fef3c7',
        },
        'on-warning': {
          DEFAULT: '#78350f',
        },
      },
      fontFamily: {
        sans: ['"Public Sans"', 'sans-serif'],
        display: ['"Public Sans"', 'sans-serif'],
        data: ['"Inter"', 'sans-serif'],
      },
      borderRadius: {
        sm: '0.125rem',
        DEFAULT: '0.25rem',
        md: '0.375rem',
        lg: '0.5rem',
        xl: '0.75rem',
        full: '9999px',
      },
      spacing: {
        'gutter-base': '1.5rem',
        'stack-sm': '0.5rem',
        'stack-md': '1rem',
        'stack-lg': '2rem',
        'sidebar': '280px',
      },
      maxWidth: {
        'container-max': '1440px',
      },
    },
  },
  plugins: [],
};

export default config;
