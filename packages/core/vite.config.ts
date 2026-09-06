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
        'elements/um-button': resolve(import.meta.dirname, 'src/elements/um-button.ts'),
        'elements/um-input': resolve(import.meta.dirname, 'src/elements/um-input.ts'),
        'elements/um-modal': resolve(import.meta.dirname, 'src/elements/um-modal.ts'),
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
