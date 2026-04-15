import { resolve } from 'node:path'
import { defineConfig } from 'vite'

const cssAlias = (name: string) => resolve(import.meta.dirname, `../packages/core/src/css/${name}.css`)

export default defineConfig({
  server: { port: 3000 },
  resolve: {
    alias: {
      '@umstack/core/css/button': cssAlias('button'),
      '@umstack/core/css/input': cssAlias('input'),
      '@umstack/core/css/modal': cssAlias('modal'),
      '@umstack/core/css/divider': cssAlias('divider'),
      '@umstack/core/css/spacer': cssAlias('spacer'),
      '@umstack/core/css/skeleton': cssAlias('skeleton'),
      '@umstack/core/css/code': cssAlias('code'),
      '@umstack/core/css/kbd': cssAlias('kbd'),
      '@umstack/core/css/spinner': cssAlias('spinner'),
      '@umstack/core/css/progress': cssAlias('progress'),
      '@umstack/core/css/progress-circle': cssAlias('progress-circle'),
      '@umstack/core/css/link': cssAlias('link'),
      '@umstack/core/css/checkbox': cssAlias('checkbox'),
      '@umstack/core/css/radio': cssAlias('radio'),
      '@umstack/core/css/switch': cssAlias('switch'),
      '@umstack/core/css/slider': cssAlias('slider'),
      '@umstack/core/css/toggle-button': cssAlias('toggle-button'),
      '@umstack/core/css': cssAlias('index'),
    },
  },
})
