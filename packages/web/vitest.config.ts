import { resolve } from 'node:path'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    alias: {
      '@umstack/core/css/button': resolve(import.meta.dirname, '../core/src/css/button.css'),
      '@umstack/core/css/input': resolve(import.meta.dirname, '../core/src/css/input.css'),
      '@umstack/core/css/modal': resolve(import.meta.dirname, '../core/src/css/modal.css'),
      '@umstack/core/css/divider': resolve(import.meta.dirname, '../core/src/css/divider.css'),
      '@umstack/core/css/spacer': resolve(import.meta.dirname, '../core/src/css/spacer.css'),
      '@umstack/core/css/skeleton': resolve(import.meta.dirname, '../core/src/css/skeleton.css'),
      '@umstack/core/css/code': resolve(import.meta.dirname, '../core/src/css/code.css'),
      '@umstack/core/css/kbd': resolve(import.meta.dirname, '../core/src/css/kbd.css'),
      '@umstack/core/css/spinner': resolve(import.meta.dirname, '../core/src/css/spinner.css'),
      '@umstack/core/css/progress': resolve(import.meta.dirname, '../core/src/css/progress.css'),
      '@umstack/core/css/progress-circle': resolve(import.meta.dirname, '../core/src/css/progress-circle.css'),
      '@umstack/core/css/link': resolve(import.meta.dirname, '../core/src/css/link.css'),
      '@umstack/core/css/checkbox': resolve(import.meta.dirname, '../core/src/css/checkbox.css'),
      '@umstack/core/css/radio': resolve(import.meta.dirname, '../core/src/css/radio.css'),
      '@umstack/core/css/switch': resolve(import.meta.dirname, '../core/src/css/switch.css'),
      '@umstack/core/css/slider': resolve(import.meta.dirname, '../core/src/css/slider.css'),
      '@umstack/core/css/toggle-button': resolve(import.meta.dirname, '../core/src/css/toggle-button.css'),
      '@umstack/core/css/textarea': resolve(import.meta.dirname, '../core/src/css/textarea.css'),
      '@umstack/core/css/card': resolve(import.meta.dirname, '../core/src/css/card.css'),
      '@umstack/core/css/alert': resolve(import.meta.dirname, '../core/src/css/alert.css'),
      '@umstack/core/css/avatar': resolve(import.meta.dirname, '../core/src/css/avatar.css'),
      '@umstack/core/css/badge': resolve(import.meta.dirname, '../core/src/css/badge.css'),
      '@umstack/core/css/chip': resolve(import.meta.dirname, '../core/src/css/chip.css'),
      '@umstack/core/css/image': resolve(import.meta.dirname, '../core/src/css/image.css'),
      '@umstack/core/css/scroll-shadow': resolve(import.meta.dirname, '../core/src/css/scroll-shadow.css'),
      '@umstack/core/css/snippet': resolve(import.meta.dirname, '../core/src/css/snippet.css'),
      '@umstack/core/css/user': resolve(import.meta.dirname, '../core/src/css/user.css'),
      '@umstack/core/css/breadcrumbs': resolve(import.meta.dirname, '../core/src/css/breadcrumbs.css'),
      '@umstack/core/css/number-input': resolve(import.meta.dirname, '../core/src/css/number-input.css'),
      '@umstack/core/css': resolve(import.meta.dirname, '../core/src/css'),
    },
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/__tests__/**/*.test.ts'],
  },
})
