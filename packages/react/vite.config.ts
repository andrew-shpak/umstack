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
        button: resolve(import.meta.dirname, 'src/button.tsx'),
        input: resolve(import.meta.dirname, 'src/input.tsx'),
        modal: resolve(import.meta.dirname, 'src/modal.tsx'),
      },
      formats: ['es'],
    },
    rolldownOptions: {
      external: [
        'react',
        'react-dom',
        'react/jsx-runtime',
        /^@umstack\//,
      ],
      output: {
        preserveModules: false,
      },
    },
  },
})
