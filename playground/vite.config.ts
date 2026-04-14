import { resolve } from 'node:path'
import { defineConfig } from 'vite'

export default defineConfig({
  server: {
    port: 3000,
  },
  resolve: {
    alias: {
      library: resolve(import.meta.dirname, '../packages/library/src'),
    },
  },
})
