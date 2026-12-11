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
        agri: {
          bg: '#FFFDF7',
          card: '#FFFFFF',
          text: '#263238',
          subtext: '#546E7A',
          primary: '#2E7D32',      // Leaf Green
          secondary: '#66BB6A',    // Fresh Green
          deep: '#1B5E20',         // Deep Forest Green
          accent: '#F9A825',       // Harvest Yellow
          earth: '#6D4C41',        // Earth Brown
          soil: '#4E342E',         // Soil Brown
          softGreen: '#E8F5E9',    // Soft Green tint
          softYellow: '#FFF8E1',   // Soft Yellow tint
          danger: '#C62828',       // Critical alert red
          border: '#E2E8F0',
          borderGreen: 'rgba(46, 125, 50, 0.2)',
          50: '#E8F5E9',
          100: '#C8E6C9',
          200: '#A5D6A7',
          300: '#81C784',
          400: '#66BB6A',
          500: '#4CAF50',
          600: '#43A047',
          700: '#2E7D32',
          800: '#1B5E20',
          900: '#0F3E13',
        }
      },
      fontFamily: {
        sans: ['Inter', 'Outfit', 'system-ui', '-apple-system', 'sans-serif'],
      },
      fontSize: {
        'mobile-body': ['15px', '22px'],
        'mobile-body-lg': ['16px', '24px'],
      },
      boxShadow: {
        'agri': '0 2px 8px -1px rgba(46, 125, 50, 0.08), 0 1px 4px -1px rgba(0, 0, 0, 0.04)',
        'agri-card': '0 4px 16px -2px rgba(46, 125, 50, 0.06), 0 2px 6px -1px rgba(0, 0, 0, 0.03)',
        'agri-hover': '0 8px 24px -4px rgba(46, 125, 50, 0.12), 0 4px 10px -2px rgba(0, 0, 0, 0.05)',
      }
    },
  },
  plugins: [],
}
