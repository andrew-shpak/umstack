import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import dts from 'vite-plugin-dts'

export default defineConfig({
  plugins: [
    {
      name: 'angular-partial-compilation',
      enforce: 'pre',
      load(id) {
        const match = id.match(/\/src\/(empty-state|stat|nav-link|copy-button|search-input|stepper|stepper-item|switch|select|modal|modal-header|modal-body|modal-footer|drawer|alert-dialog)\.component\.ts$/)
        if (match) return readFileSync(resolve(import.meta.dirname, `.angular-build/${match[1]}.component.js`), 'utf8')
      },
    },
    dts({ include: ['src'] }),
  ],
  build: {
    lib: {
      entry: {
        'empty-state': resolve(import.meta.dirname, 'src/empty-state.component.ts'),
        'stat': resolve(import.meta.dirname, 'src/stat.component.ts'),
        'nav-link': resolve(import.meta.dirname, 'src/nav-link.component.ts'),
        'copy-button': resolve(import.meta.dirname, 'src/copy-button.component.ts'),
        'search-input': resolve(import.meta.dirname, 'src/search-input.component.ts'),
        'stepper': resolve(import.meta.dirname, 'src/stepper.component.ts'),

        'toast': resolve(import.meta.dirname, 'src/toast.component.ts'),
        'menu': resolve(import.meta.dirname, 'src/menu.component.ts'),
        'listbox': resolve(import.meta.dirname, 'src/listbox.component.ts'),
        'form': resolve(import.meta.dirname, 'src/form.component.ts'),
        index: resolve(import.meta.dirname, 'src/index.ts'),
        button: resolve(import.meta.dirname, 'src/button.component.ts'),
        input: resolve(import.meta.dirname, 'src/input.component.ts'),
        modal: resolve(import.meta.dirname, 'src/modal.component.ts'),
        divider: resolve(import.meta.dirname, 'src/divider.component.ts'),
        spacer: resolve(import.meta.dirname, 'src/spacer.component.ts'),
        skeleton: resolve(import.meta.dirname, 'src/skeleton.component.ts'),
        code: resolve(import.meta.dirname, 'src/code.component.ts'),
        kbd: resolve(import.meta.dirname, 'src/kbd.component.ts'),
        spinner: resolve(import.meta.dirname, 'src/spinner.component.ts'),
        progress: resolve(import.meta.dirname, 'src/progress.component.ts'),
        'progress-circle': resolve(import.meta.dirname, 'src/progress-circle.component.ts'),
        link: resolve(import.meta.dirname, 'src/link.component.ts'),
        checkbox: resolve(import.meta.dirname, 'src/checkbox.component.ts'),
        radio: resolve(import.meta.dirname, 'src/radio.component.ts'),
        'radio-group': resolve(import.meta.dirname, 'src/radio-group.component.ts'),
        switch: resolve(import.meta.dirname, 'src/switch.component.ts'),
        slider: resolve(import.meta.dirname, 'src/slider.component.ts'),
        'toggle-button': resolve(import.meta.dirname, 'src/toggle-button.component.ts'),
        textarea: resolve(import.meta.dirname, 'src/textarea.component.ts'),
        card: resolve(import.meta.dirname, 'src/card.component.ts'),
        alert: resolve(import.meta.dirname, 'src/alert.component.ts'),
        avatar: resolve(import.meta.dirname, 'src/avatar.component.ts'),
        badge: resolve(import.meta.dirname, 'src/badge.component.ts'),
        chip: resolve(import.meta.dirname, 'src/chip.component.ts'),
        image: resolve(import.meta.dirname, 'src/image.component.ts'),
        'scroll-shadow': resolve(import.meta.dirname, 'src/scroll-shadow.component.ts'),
        snippet: resolve(import.meta.dirname, 'src/snippet.component.ts'),
        user: resolve(import.meta.dirname, 'src/user.component.ts'),
        breadcrumbs: resolve(import.meta.dirname, 'src/breadcrumbs.component.ts'),
        'number-input': resolve(import.meta.dirname, 'src/number-input.component.ts'),
        accordion: resolve(import.meta.dirname, 'src/accordion.component.ts'),
        tabs: resolve(import.meta.dirname, 'src/tabs.component.ts'),
        upload: resolve(import.meta.dirname, 'src/upload.component.ts'),
        'input-otp': resolve(import.meta.dirname, 'src/input-otp.component.ts'),
        table: resolve(import.meta.dirname, 'src/table.component.ts'),
        navbar: resolve(import.meta.dirname, 'src/navbar.component.ts'),
        popover: resolve(import.meta.dirname, 'src/popover.component.ts'),
        tooltip: resolve(import.meta.dirname, 'src/tooltip.component.ts'),
        dropdown: resolve(import.meta.dirname, 'src/dropdown.component.ts'),
        select: resolve(import.meta.dirname, 'src/select.component.ts'),
        autocomplete: resolve(import.meta.dirname, 'src/autocomplete.component.ts'),
        'date-picker': resolve(import.meta.dirname, 'src/date-picker.component.ts'),
        drawer: resolve(import.meta.dirname, 'src/drawer.component.ts'),
        'alert-dialog': resolve(import.meta.dirname, 'src/alert-dialog.component.ts'),
      },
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
