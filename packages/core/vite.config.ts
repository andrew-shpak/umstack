import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import dts from 'vite-plugin-dts'

export default defineConfig({
  plugins: [
    dts({ include: ['src'] }),
  ],
  build: {
    lib: {
      entry: {
        index: resolve(import.meta.dirname, 'src/index.ts'),
        'elements/um-button': resolve(import.meta.dirname, 'src/elements/um-button.ts'),
        'elements/um-input': resolve(import.meta.dirname, 'src/elements/um-input.ts'),
        'elements/um-modal': resolve(import.meta.dirname, 'src/elements/um-modal.ts'),
      },
      formats: ['es'],
    },
    cssCodeSplit: true,
    rolldownOptions: {
      output: {
        preserveModules: false,
      },
    },
  },
})
