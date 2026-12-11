/*
 * Author: Domonick Mack
 * Date: 2026-12-11
 * Description: Tailwind CSS theme configuration for the darkroom studio UI.
 */

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        studio: {
          bg: '#0E0E11',
          panel: '#18181D',
          elevated: '#222229',
          border: '#2E2E38',
          amber: '#FF7A2F',
          cream: '#F5F2EB',
          muted: '#9A9AA6',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
        hand: ['Caveat', 'cursive'],
      },
    },
  },
  plugins: [],
};
