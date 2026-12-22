import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import solid from '@solidjs/vite-plugin'

const cssAlias = (name: string) => resolve(import.meta.dirname, `../packages/core/src/css/${name}.css`)

export default defineConfig({
  plugins: [svelte({ configFile: false }), solid({ include: '**/solid-*.tsx' })],
  define: {
    __VUE_OPTIONS_API__: 'true',
    __VUE_PROD_DEVTOOLS__: 'false',
    __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false',
  },
  server: { port: 3000 },
  // Keep native direction selectors: lowering :dir() to language selectors breaks dir="rtl" demos.
  build: { cssTarget: 'esnext' },
  resolve: {
    alias: [
      { find: /^@umstack\/core\/css\/(.+)$/, replacement: cssAlias('$1') },
      { find: '@umstack/core/css', replacement: cssAlias('index') },
      { find: /^@umstack\/core$/, replacement: resolve(import.meta.dirname, '../packages/core/dist/index.js') },
    ],
  },
})
