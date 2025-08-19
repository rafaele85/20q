/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        'sans': ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        'display': ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      fontSize: {
        // Typography Scale: 32/24/20/16/14
        'display': ['2rem', { lineHeight: '1.2', letterSpacing: '-0.02em', fontWeight: '800' }], // 32px - H1
        'headline': ['1.5rem', { lineHeight: '1.25', letterSpacing: '-0.01em', fontWeight: '700' }], // 24px - H2  
        'title': ['1.25rem', { lineHeight: '1.3', letterSpacing: '0', fontWeight: '600' }], // 20px - H3
        'body': ['1rem', { lineHeight: '1.5', letterSpacing: '0', fontWeight: '400' }], // 16px - body
        'small': ['0.875rem', { lineHeight: '1.4', letterSpacing: '0', fontWeight: '400' }], // 14px - small
      },
      letterSpacing: {
        'tight': '-0.02em',
        'snug': '-0.01em',
      },
      animation: {
        'ping-delayed-500': 'ping 1s cubic-bezier(0, 0, 0.2, 1) 0.5s infinite',
        'ping-delayed-1000': 'ping 1s cubic-bezier(0, 0, 0.2, 1) 1s infinite',
      }
    },
  },
  plugins: [],
};