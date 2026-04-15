import { resolve } from 'node:path'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import dts from 'vite-plugin-dts'

export default defineConfig({
  plugins: [
    vue(),
    dts({ include: ['src'] }),
  ],
  build: {
    lib: {
      entry: {
        index: resolve(import.meta.dirname, 'src/index.ts'),
        button: resolve(import.meta.dirname, 'src/button.ts'),
        input: resolve(import.meta.dirname, 'src/input.ts'),
        modal: resolve(import.meta.dirname, 'src/modal.ts'),
        divider: resolve(import.meta.dirname, 'src/divider.ts'),
        spacer: resolve(import.meta.dirname, 'src/spacer.ts'),
        skeleton: resolve(import.meta.dirname, 'src/skeleton.ts'),
        code: resolve(import.meta.dirname, 'src/code.ts'),
        kbd: resolve(import.meta.dirname, 'src/kbd.ts'),
        spinner: resolve(import.meta.dirname, 'src/spinner.ts'),
        progress: resolve(import.meta.dirname, 'src/progress.ts'),
        'progress-circle': resolve(import.meta.dirname, 'src/progress-circle.ts'),
        link: resolve(import.meta.dirname, 'src/link.ts'),
        checkbox: resolve(import.meta.dirname, 'src/checkbox.ts'),
        radio: resolve(import.meta.dirname, 'src/radio.ts'),
        switch: resolve(import.meta.dirname, 'src/switch.ts'),
        slider: resolve(import.meta.dirname, 'src/slider.ts'),
        'toggle-button': resolve(import.meta.dirname, 'src/toggle-button.ts'),
        textarea: resolve(import.meta.dirname, 'src/textarea.ts'),
        card: resolve(import.meta.dirname, 'src/card.ts'),
        alert: resolve(import.meta.dirname, 'src/alert.ts'),
        avatar: resolve(import.meta.dirname, 'src/avatar.ts'),
        badge: resolve(import.meta.dirname, 'src/badge.ts'),
        chip: resolve(import.meta.dirname, 'src/chip.ts'),
        image: resolve(import.meta.dirname, 'src/image.ts'),
        'scroll-shadow': resolve(import.meta.dirname, 'src/scroll-shadow.ts'),
        snippet: resolve(import.meta.dirname, 'src/snippet.ts'),
        user: resolve(import.meta.dirname, 'src/user.ts'),
        breadcrumbs: resolve(import.meta.dirname, 'src/breadcrumbs.ts'),
        'number-input': resolve(import.meta.dirname, 'src/number-input.ts'),
        accordion: resolve(import.meta.dirname, 'src/accordion.ts'),
        tabs: resolve(import.meta.dirname, 'src/tabs.ts'),
        upload: resolve(import.meta.dirname, 'src/upload.ts'),
        'input-otp': resolve(import.meta.dirname, 'src/input-otp.ts'),
        table: resolve(import.meta.dirname, 'src/table.ts'),
        navbar: resolve(import.meta.dirname, 'src/navbar.ts'),
        popover: resolve(import.meta.dirname, 'src/popover.ts'),
        tooltip: resolve(import.meta.dirname, 'src/tooltip.ts'),
        dropdown: resolve(import.meta.dirname, 'src/dropdown.ts'),
        select: resolve(import.meta.dirname, 'src/select.ts'),
        autocomplete: resolve(import.meta.dirname, 'src/autocomplete.ts'),
        'date-picker': resolve(import.meta.dirname, 'src/date-picker.ts'),
        drawer: resolve(import.meta.dirname, 'src/drawer.ts'),
        'alert-dialog': resolve(import.meta.dirname, 'src/alert-dialog.ts'),
      },
      formats: ['es'],
    },
    rolldownOptions: {
      external: [
        'vue',
        /^@umstack\//,
      ],
      output: {
        preserveModules: false,
      },
    },
  },
})
