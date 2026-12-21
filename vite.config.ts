import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Quando publicar no GitHub Pages, ajuste base para "/NOME-DO-REPOSITORIO/".
// Se o repositório se chamar Del-Lava-Car, use "/Del-Lava-Car/".
export default defineConfig({
  plugins: [react()],
  base: '/DEL-LAVA-CAR/',
})