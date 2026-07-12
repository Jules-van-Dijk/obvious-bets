/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0A0B0D',
        surface: '#15171B',
        'surface-2': '#1D2025',
        border: '#282C33',
        text: '#EDEEF0',
        'text-dim': '#888E97',
        'text-faint': '#565B63',
        yes: '#3DFFB0',
        'yes-dim': 'rgba(61,255,176,0.12)',
        no: '#FF4D6D',
        'no-dim': 'rgba(255,77,109,0.12)',
        amber: '#FFC857',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
