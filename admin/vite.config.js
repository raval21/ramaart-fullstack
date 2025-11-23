import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'  // <--- 1. CHECK THIS IMPORT

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),  // <--- 2. CHECK THIS FUNCTION CALL
  ],
})