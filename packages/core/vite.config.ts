import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import dts from 'vite-plugin-dts'

export default defineConfig({
  plugins: [
    dts({ include: ['src'], exclude: ['src/**/__tests__/**'] }),
  ],
  build: {
    lib: {
      entry: {
        ripple: resolve(import.meta.dirname, 'src/ripple.ts'),
        'pagination': resolve(import.meta.dirname, 'src/pagination.ts'),
        index: resolve(import.meta.dirname, 'src/index.ts'),
      },
      formats: ['es'],
    },
    cssCodeSplit: true,
    rolldownOptions: {
      external: [/^@internationalized\//],
      output: {
        preserveModules: false,
      },
    },
  },
})
