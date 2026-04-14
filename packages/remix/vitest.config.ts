import { defineConfig } from 'vitest/config'

export default defineConfig({
  oxc: {
    jsxImportSource: '@remix-run/component',
  },
  test: {
    include: ['src/**/__tests__/**/*.test.ts'],
  },
})
