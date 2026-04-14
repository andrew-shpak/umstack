import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import solid from 'vite-plugin-solid'
import dts from 'vite-plugin-dts'

export default defineConfig({
  plugins: [
    solid(),
    dts({ include: ['src'] }),
  ],
  build: {
    lib: {
      entry: {
        index: resolve(import.meta.dirname, 'src/index.ts'),
        button: resolve(import.meta.dirname, 'src/button.tsx'),
        input: resolve(import.meta.dirname, 'src/input.tsx'),
        modal: resolve(import.meta.dirname, 'src/modal.tsx'),
      },
      formats: ['es'],
    },
    rolldownOptions: {
      external: [
        'solid-js',
        'solid-js/web',
        'solid-js/store',
        /^@umstack\//,
      ],
      output: {
        preserveModules: false,
      },
    },
  },
})
