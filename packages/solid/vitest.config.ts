import { resolve } from 'node:path'
import { defineConfig } from 'vitest/config'
import solid from 'vite-plugin-solid'

export default defineConfig({
  plugins: [solid()],
  resolve: {
    conditions: ['browser'],
    alias: [
      { find: /^@umstack\/core\/css\/(.+)$/, replacement: resolve(import.meta.dirname, '../core/src/css/$1.css') },
      { find: /^@umstack\/core$/, replacement: resolve(import.meta.dirname, '../core/src/index.ts') },
    ],
  },
  test: { environment: 'jsdom', include: ['tests/**/*.test.tsx'] },
})
