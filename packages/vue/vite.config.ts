import { resolve } from 'node:path'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import dts from 'vite-plugin-dts'

export default defineConfig({
  plugins: [
    vue(),
    dts({ include: ['src'] }),
  ],
  build: {
    lib: {
      entry: {
        index: resolve(import.meta.dirname, 'src/index.ts'),
        button: resolve(import.meta.dirname, 'src/button.ts'),
        input: resolve(import.meta.dirname, 'src/input.ts'),
        modal: resolve(import.meta.dirname, 'src/modal.ts'),
        divider: resolve(import.meta.dirname, 'src/divider.ts'),
        spacer: resolve(import.meta.dirname, 'src/spacer.ts'),
        skeleton: resolve(import.meta.dirname, 'src/skeleton.ts'),
        code: resolve(import.meta.dirname, 'src/code.ts'),
        kbd: resolve(import.meta.dirname, 'src/kbd.ts'),
        spinner: resolve(import.meta.dirname, 'src/spinner.ts'),
        progress: resolve(import.meta.dirname, 'src/progress.ts'),
        'progress-circle': resolve(import.meta.dirname, 'src/progress-circle.ts'),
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
