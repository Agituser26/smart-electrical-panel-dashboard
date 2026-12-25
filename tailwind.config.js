/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Remap all navy 'panel-*' surfaces to pure jet-black and dark charcoal greys
        panel: {
          950: '#050505', // Jet-black main canvas background
          900: '#0d0d0f', // Deep charcoal card & sidebar background
          850: '#161618', // Elevated card / input surface
          800: '#1f1f23', // Hover & active pill surface
          750: '#27272a', // Standard subtle border
          700: '#3f3f46', // Highlighted border
          600: '#52525b', // Muted accent
        },
        // Remap 'cyan' & 'teal' utilities across the entire app to crisp white & silver-grey
        cyan: {
          50: '#fafafa',
          100: '#f4f4f5',
          200: '#e4e4e7',
          300: '#d4d4d8',
          400: '#ffffff', // Crisp white for active icons, links, and primary highlights
          500: '#a1a1aa', // Silver-grey for active borders and indicators
          600: '#71717a', // Medium grey for primary buttons
          700: '#52525b',
          800: '#3f3f46',
          900: '#27272a',
          950: '#18181b',
        },
        teal: {
          300: '#d4d4d8',
          400: '#ffffff',
          500: '#a1a1aa',
          600: '#71717a',
          900: '#27272a',
          950: '#18181b',
        },
      },
      boxShadow: {
        'panel': '0 4px 24px -4px rgba(0, 0, 0, 0.75)',
        'glow-cyan': '0 0 16px rgba(255, 255, 255, 0.12)', // Subtle neutral white/grey glow
      },
    },
  },
  plugins: [],
};