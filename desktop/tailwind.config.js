/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: ['selector', '[data-theme="dark"]'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Avenir Next', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica', 'Arial', 'sans-serif'],
      },
      colors: {
        primary: {
          DEFAULT: 'var(--primary-color)',
          hover: 'var(--primary-color-hover)',
        },
        kanban: 'var(--kanban-background-color)',
        topbar: 'var(--topbar-background-color)',
        calendar: 'var(--calendar-background-color)',
        cardLight: '#ffffff',
        cardBackgroundLight: '#ffffff',
        cardBackgroundDark: '#222225',
        cardBorderColorDark: 'rgba(255, 255, 255, 0.045)',
      },
    },
  },
  plugins: [],
};
