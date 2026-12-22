import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({
  base:'./',publicDir:false,plugins:[react()],
  build:{outDir:'docs',emptyOutDir:false,chunkSizeWarningLimit:14000,rollupOptions:{output:{entryFileNames:'bundle.js'}}}
})
