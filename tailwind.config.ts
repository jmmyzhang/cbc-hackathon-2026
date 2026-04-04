import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        teal: {
          primary: '#1D9E75',
          light: 'rgba(29, 158, 117, 0.15)',
          border: 'rgba(29, 158, 117, 0.6)',
        },
        bg: {
          base: '#FAFAF9',
        },
        text: {
          base: '#1C1C1A',
        },
        border: {
          subtle: 'rgba(0, 0, 0, 0.10)',
        },
      },
      borderRadius: {
        card: '12px',
        sheet: '20px',
        chip: '999px',
      },
      maxWidth: {
        mobile: '430px',
      },
      fontFamily: {
        sans: [
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
}

export default config
