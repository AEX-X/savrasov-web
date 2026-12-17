import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import {resolve} from 'node:path'

export default defineConfig({
  plugins:[react()],
  build:{outDir:'dist/client', rollupOptions:{
    input:['.','sloy','forma','kromka','reis'].map(page=>resolve(page,'index.html'))
  }},
  server:{host:'127.0.0.1',allowedHosts:['terminal.local']},
})
