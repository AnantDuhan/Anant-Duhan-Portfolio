/** @type {import('tailwindcss').Config} */
// Only the case studies use Tailwind. The home page has its own stylesheet, src/house/house.css.
export default {
  content: ['./case-studies/*.html', './src/case-studies.tsx', './src/{components,pages}/**/*.tsx'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Rozha One', 'Georgia', 'serif'],
        sans: ['Mukta', 'Segoe UI', 'system-ui', 'sans-serif'],
      },
      colors: {
        ground: '#24121A',
        deep: '#1A0C12',
        cream: '#FFF1DC',
        soft: '#EBCDB9',
        amber: '#FFC46B',
        accent: '#2AA598',
      },
    },
  },
  plugins: [],
}
