import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import solid from 'vite-plugin-solid'
import dts from 'vite-plugin-dts'

export default defineConfig({
  plugins: [
    solid(),
    dts({ include: ['src'] }),
  ],
  build: {
    lib: {
      entry: {
        index: resolve(import.meta.dirname, 'src/index.ts'),
        button: resolve(import.meta.dirname, 'src/button.tsx'),
        input: resolve(import.meta.dirname, 'src/input.tsx'),
        modal: resolve(import.meta.dirname, 'src/modal.tsx'),
        divider: resolve(import.meta.dirname, 'src/divider.tsx'),
        spacer: resolve(import.meta.dirname, 'src/spacer.tsx'),
        skeleton: resolve(import.meta.dirname, 'src/skeleton.tsx'),
        code: resolve(import.meta.dirname, 'src/code.tsx'),
        kbd: resolve(import.meta.dirname, 'src/kbd.tsx'),
        spinner: resolve(import.meta.dirname, 'src/spinner.tsx'),
        progress: resolve(import.meta.dirname, 'src/progress.tsx'),
        'progress-circle': resolve(import.meta.dirname, 'src/progress-circle.tsx'),
        link: resolve(import.meta.dirname, 'src/link.tsx'),
        checkbox: resolve(import.meta.dirname, 'src/checkbox.tsx'),
        radio: resolve(import.meta.dirname, 'src/radio.tsx'),
        switch: resolve(import.meta.dirname, 'src/switch.tsx'),
        slider: resolve(import.meta.dirname, 'src/slider.tsx'),
        'toggle-button': resolve(import.meta.dirname, 'src/toggle-button.tsx'),
        textarea: resolve(import.meta.dirname, 'src/textarea.tsx'),
        card: resolve(import.meta.dirname, 'src/card.tsx'),
        alert: resolve(import.meta.dirname, 'src/alert.tsx'),
        avatar: resolve(import.meta.dirname, 'src/avatar.tsx'),
        badge: resolve(import.meta.dirname, 'src/badge.tsx'),
        chip: resolve(import.meta.dirname, 'src/chip.tsx'),
        image: resolve(import.meta.dirname, 'src/image.tsx'),
        'scroll-shadow': resolve(import.meta.dirname, 'src/scroll-shadow.tsx'),
        snippet: resolve(import.meta.dirname, 'src/snippet.tsx'),
        user: resolve(import.meta.dirname, 'src/user.tsx'),
        breadcrumbs: resolve(import.meta.dirname, 'src/breadcrumbs.tsx'),
        'number-input': resolve(import.meta.dirname, 'src/number-input.tsx'),
        accordion: resolve(import.meta.dirname, 'src/accordion.tsx'),
        tabs: resolve(import.meta.dirname, 'src/tabs.tsx'),
        upload: resolve(import.meta.dirname, 'src/upload.tsx'),
        'input-otp': resolve(import.meta.dirname, 'src/input-otp.tsx'),
        table: resolve(import.meta.dirname, 'src/table.tsx'),
        navbar: resolve(import.meta.dirname, 'src/navbar.tsx'),
        popover: resolve(import.meta.dirname, 'src/popover.tsx'),
        tooltip: resolve(import.meta.dirname, 'src/tooltip.tsx'),
        dropdown: resolve(import.meta.dirname, 'src/dropdown.tsx'),
        select: resolve(import.meta.dirname, 'src/select.tsx'),
        autocomplete: resolve(import.meta.dirname, 'src/autocomplete.tsx'),
        'date-picker': resolve(import.meta.dirname, 'src/date-picker.tsx'),
        drawer: resolve(import.meta.dirname, 'src/drawer.tsx'),
        'alert-dialog': resolve(import.meta.dirname, 'src/alert-dialog.tsx'),
      },
      formats: ['es'],
    },
    rolldownOptions: {
      external: [
        'solid-js',
        'solid-js/web',
        'solid-js/store',
        /^@umstack\//,
      ],
      output: {
        preserveModules: false,
      },
    },
  },
})
