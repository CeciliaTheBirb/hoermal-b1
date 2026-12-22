import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import {createHash} from 'node:crypto'

const versionedScript = {
  name:'versioned-script', apply:'build',
  transformIndexHtml(html, {bundle}) {
    const entry=bundle?.['bundle.js']
    if(entry?.type!=='chunk') return html
    const version=createHash('sha256').update(entry.code).digest('hex').slice(0,12)
    return html.replace('src="./bundle.js"',`src="./bundle.js?v=${version}"`)
  }
}
export default defineConfig({
  base:'./',publicDir:false,plugins:[react(),versionedScript],
  build:{outDir:'docs',emptyOutDir:false,chunkSizeWarningLimit:14000,rollupOptions:{output:{entryFileNames:'bundle.js'}}}
})
