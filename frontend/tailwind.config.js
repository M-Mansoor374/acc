/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Reference color palette
        dark: {
          DEFAULT: '#0A0F2D',
          light: '#0F1A3D',
        },
        bright: {
          DEFAULT: '#1FB6FF',
          light: '#4FC7FF',
          dark: '#0D9FD9',
        },
        purple: {
          DEFAULT: '#9638FF',
          light: '#B366FF',
          dark: '#7A2ECC',
        },
        light: {
          DEFAULT: '#F5F7FA',
          dark: '#E8ECF1',
        },
        // Keep existing for backward compatibility
        primary: {
          DEFAULT: '#1FB6FF',
          dark: '#0D9FD9',
        },
        accent: {
          DEFAULT: '#9638FF',
        },
      },
      fontFamily: {
        sans: ['Poppins', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
