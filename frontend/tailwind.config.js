/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        slate: {
          850: '#111827',
          925: '#0B0F19',
          950: '#070A12',
        },
        primary: {
          DEFAULT: '#4F46E5', // Deep Indigo
          light: '#6366F1',
          dark: '#3730A3',
        },
        secondary: {
          DEFAULT: '#2563EB', // Electric Blue
          light: '#3B82F6',
          dark: '#1D4ED8',
        },
        accent: {
          DEFAULT: '#06B6D4', // Cyan
          light: '#22D3EE',
          dark: '#0891B2',
        },
        retention: {
          DEFAULT: '#10B981', // Emerald Green
          light: '#34D399',
          dark: '#059669',
        },
        churn: {
          DEFAULT: '#F43F5E', // Rose Red
          light: '#FB7185',
          dark: '#E11D48',
        },
        warning: {
          DEFAULT: '#F59E0B', // Amber
          light: '#FBBF24',
          dark: '#D97706',
        },
        surface: {
          light: '#F8FAFC',
          dark: '#0B0F19',
          cardLight: '#FFFFFF',
          cardDark: '#111827',
          cardDarkHover: '#1E293B',
          borderLight: '#E2E8F0',
          borderDark: '#1E293B'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
