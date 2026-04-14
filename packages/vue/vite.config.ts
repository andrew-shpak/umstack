import { resolve } from 'node:path'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import dts from 'vite-plugin-dts'

export default defineConfig({
  plugins: [
    vue({
      template: {
        compilerOptions: {
          isCustomElement: (tag) => tag.startsWith('um-'),
        },
      },
    }),
    dts({ include: ['src'] }),
  ],
  build: {
    lib: {
      entry: {
        index: resolve(import.meta.dirname, 'src/index.ts'),
        button: resolve(import.meta.dirname, 'src/button.ts'),
        input: resolve(import.meta.dirname, 'src/input.ts'),
        modal: resolve(import.meta.dirname, 'src/modal.ts'),
      },
      formats: ['es'],
    },
    rolldownOptions: {
      external: [
        'vue',
        /^@umstack\//,
      ],
      output: {
        preserveModules: false,
      },
    },
  },
})
