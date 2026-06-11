/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Syne', 'sans-serif'],
        mono: ['DM Mono', 'monospace'],
      },
      colors: {
        bg:       '#0a0a0f',
        surface:  '#111118',
        surface2: '#1a1a24',
        border:   '#2a2a3a',
        accent:   '#7c6dfa',
        accent2:  '#fa6d6d',
        green:    '#6dfaaa',
        muted:    '#6b6b88',
      },
      animation: {
        'fade-up': 'fadeUp .3s ease',
        'pulse-slow': 'pulse 2s infinite',
      },
      keyframes: {
        fadeUp: {
          '0%':   { opacity: 0, transform: 'translateY(8px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        }
      }
    }
  },
  plugins: [],
}
