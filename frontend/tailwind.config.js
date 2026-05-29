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
        brand: {
          darkBg: '#0b0f19',
          cardDark: '#121a2e',
          glassDark: 'rgba(18, 26, 46, 0.6)',
          primary: '#4f46e5',   // Indigo
          secondary: '#8b5cf6', // Violet
          accent: '#06b6d4',    // Cyan
          success: '#10b981',   // Emerald
          danger: '#ef4444',    // Red
          warning: '#f59e0b',   // Amber
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
      },
      backdropBlur: {
        xs: '2px',
      },
      boxShadow: {
        'glow-primary': '0 0 15px rgba(79, 70, 229, 0.4)',
        'glow-accent': '0 0 15px rgba(6, 118, 212, 0.4)',
        'glow-success': '0 0 15px rgba(16, 185, 129, 0.4)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
}
