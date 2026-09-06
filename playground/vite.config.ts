import { resolve } from 'node:path'
import { defineConfig } from 'vite'

const cssAlias = (name: string) => resolve(import.meta.dirname, `../packages/core/src/css/${name}.css`)

export default defineConfig({
  server: { port: 3000 },
  resolve: {
    alias: [
      { find: /^@umstack\/core\/css\/(.+)$/, replacement: cssAlias('$1') },
      { find: '@umstack/core/css', replacement: cssAlias('index') },
    ],
  },
})
