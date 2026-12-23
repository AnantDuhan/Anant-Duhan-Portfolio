import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  appType: 'mpa', // separate pages, so an unknown address is a 404 and not the home page
  build: {
    rolldownOptions: {
      input: [
        'index.html',
        '404.html',
        'case-studies/maison.html',
        'case-studies/toastcraft.html',
        'case-studies/unified-desk.html',
        'case-studies/fosslens.html',
      ],
    },
  },
})
