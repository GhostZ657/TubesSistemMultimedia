/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        page: '#f5f6fe',
        mist: '#e8eefc',
        mist2: '#d9e3fa',
        ink: '#111d3b',
        mute: '#5a6480',
        siaga: { DEFAULT: '#b5121b', dark: '#970d15', soft: '#fde1e0', bright: '#d92d2d' },
        brand: { DEFAULT: '#0b57d0', soft: '#d9e6fd' },
        ok: { DEFAULT: '#0f9a64', soft: '#dcf7ea' },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(17,29,59,.05), 0 6px 18px rgba(17,29,59,.06)',
        cta: '0 8px 20px rgba(181,18,27,.28)',
      },
    },
  },
  plugins: [],
}
