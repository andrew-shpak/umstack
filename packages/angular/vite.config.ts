import { basename, resolve } from 'node:path'
import { defineConfig } from 'vite'
import manifest from './package.json' with { type: 'json' }

const entries = Object.fromEntries(Object.values(manifest.exports).map(({ import: runtime, types }) => [
  basename(runtime, '.js'),
  resolve(import.meta.dirname, '.angular-build', `${basename(types, '.d.ts')}.js`),
]))

export default defineConfig({
  build: {
    lib: {
      entry: entries,
      formats: ['es'],
    },
    rolldownOptions: {
      external: [
        '@angular/core',
        '@angular/common',
        '@angular/compiler',
        /^@umstack\//,
      ],
      output: {
        preserveModules: false,
      },
    },
  },
})
