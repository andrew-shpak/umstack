import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'

const cssAlias = (name: string) => resolve(import.meta.dirname, `../packages/core/src/css/${name}.css`)

export default defineConfig({
  plugins: [svelte({ configFile: false })],
  define: {
    __VUE_OPTIONS_API__: 'true',
    __VUE_PROD_DEVTOOLS__: 'false',
    __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false',
  },
  server: { port: 3000 },
  resolve: {
    alias: [
      { find: /^@umstack\/core\/css\/(.+)$/, replacement: cssAlias('$1') },
      { find: '@umstack/core/css', replacement: cssAlias('index') },
    ],
  },
})
