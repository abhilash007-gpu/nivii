/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['Newsreader', 'Georgia', 'Cambria', 'Times New Roman', 'serif'],
        sans: ['DM Sans', 'Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        mono: ['Fragment Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        ink: {
          DEFAULT: '#1a1615',
          soft: '#453f3d',
          muted: '#757170',
          slate: '#5c5f6b',
        },
        cream: {
          DEFAULT: '#fffdf7',
          soft: '#faf9f5',
          warm: '#f4f1ee',
          sand: '#eddfd0',
          butter: '#fde7ae',
        },
        nivii: {
          DEFAULT: '#640ff5',
          soft: '#ede7fe',
          blue: '#0a84ff',
          sky: '#2459d6',
        },
      },
    },
  },
  plugins: [],
};
