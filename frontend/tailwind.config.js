/*
 * Author: Domonick Mack
 * Date: 2026-12-11
 * Description: Tailwind CSS theme configuration with pure black OLED and Playfair retro typography.
 */

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        studio: {
          bg: '#000000',
          panel: '#08080A',
          elevated: '#111115',
          border: '#232329',
          amber: '#E8823A',
          cream: '#F4EFE6',
          muted: '#8D8D99',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
        hand: ['"Playwrite US Trad"', '"Playfair Display"', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
