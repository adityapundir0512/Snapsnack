/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: {
          DEFAULT: '#101010',
          darker: '#0B0B0B',
          secondary: '#171717',
          card: '#202020',
          cardHover: '#262626',
        },
        brand: {
          orange: '#F26A0A',
          orangeDark: '#8F350B',
          orangeGlow: 'rgba(242, 106, 10, 0.25)',
          orangeLight: '#FF8A3D',
        },
        text: {
          primary: '#F5F5F5',
          secondary: '#929292',
          muted: '#666666',
        },
        border: {
          subtle: '#2A2A2A',
          muted: '#303030',
          highlight: '#3F3F3F',
        },
        status: {
          green: '#22C55E',
          greenBg: 'rgba(34, 197, 94, 0.12)',
          amber: '#F59E0B',
          amberBg: 'rgba(245, 158, 11, 0.12)',
          red: '#EF4444',
          redBg: 'rgba(239, 68, 68, 0.12)',
        }
      },
      fontFamily: {
        poppins: ['Poppins', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      borderRadius: {
        'card': '22px',
        'card-lg': '26px',
        'btn': '16px',
        'pill': '9999px',
      },
      boxShadow: {
        'orange-glow': '0 0 25px rgba(242, 106, 10, 0.35)',
        'orange-glow-sm': '0 0 12px rgba(242, 106, 10, 0.25)',
        'card-subtle': '0 8px 30px rgba(0, 0, 0, 0.45)',
        'card-depth': '0 12px 36px rgba(0, 0, 0, 0.6), 0 0 1px 1px rgba(255, 255, 255, 0.05)',
      },
      animation: {
        'pulse-subtle': 'pulseSubtle 2.5s infinite ease-in-out',
        'scan-line': 'scanLine 2.2s ease-in-out infinite alternate',
      },
      keyframes: {
        pulseSubtle: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.85', transform: 'scale(0.98)' },
        },
        scanLine: {
          '0%': { transform: 'translateY(0%)', opacity: '0.9' },
          '100%': { transform: 'translateY(220px)', opacity: '0.9' },
        }
      }
    },
  },
  plugins: [],
}
