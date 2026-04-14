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
        button: resolve(import.meta.dirname, 'src/button.component.ts'),
        input: resolve(import.meta.dirname, 'src/input.component.ts'),
        modal: resolve(import.meta.dirname, 'src/modal.component.ts'),
      },
      formats: ['es'],
    },
    rolldownOptions: {
      external: [
        '@angular/core',
        '@angular/compiler',
        /^@umstack\//,
      ],
      output: {
        preserveModules: false,
      },
    },
  },
})
