import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import dts from 'vite-plugin-dts'

export default defineConfig({
  plugins: [
    dts({ include: ['src'] }),
  ],
  build: {
    lib: {
      entry: {
        index: resolve(import.meta.dirname, 'src/index.ts'),
        'elements/um-button': resolve(import.meta.dirname, 'src/elements/um-button.ts'),
        'elements/um-button-group': resolve(import.meta.dirname, 'src/elements/um-button-group.ts'),
        'elements/um-input': resolve(import.meta.dirname, 'src/elements/um-input.ts'),
        'elements/um-modal': resolve(import.meta.dirname, 'src/elements/um-modal.ts'),
        'elements/um-modal-header': resolve(import.meta.dirname, 'src/elements/um-modal-header.ts'),
        'elements/um-modal-body': resolve(import.meta.dirname, 'src/elements/um-modal-body.ts'),
        'elements/um-modal-footer': resolve(import.meta.dirname, 'src/elements/um-modal-footer.ts'),
        'elements/um-divider': resolve(import.meta.dirname, 'src/elements/um-divider.ts'),
        'elements/um-spacer': resolve(import.meta.dirname, 'src/elements/um-spacer.ts'),
        'elements/um-skeleton': resolve(import.meta.dirname, 'src/elements/um-skeleton.ts'),
        'elements/um-code': resolve(import.meta.dirname, 'src/elements/um-code.ts'),
        'elements/um-kbd': resolve(import.meta.dirname, 'src/elements/um-kbd.ts'),
        'elements/um-spinner': resolve(import.meta.dirname, 'src/elements/um-spinner.ts'),
        'elements/um-progress': resolve(import.meta.dirname, 'src/elements/um-progress.ts'),
        'elements/um-progress-circle': resolve(import.meta.dirname, 'src/elements/um-progress-circle.ts'),
        'elements/um-link': resolve(import.meta.dirname, 'src/elements/um-link.ts'),
        'elements/um-checkbox': resolve(import.meta.dirname, 'src/elements/um-checkbox.ts'),
        'elements/um-radio-group': resolve(import.meta.dirname, 'src/elements/um-radio-group.ts'),
        'elements/um-radio': resolve(import.meta.dirname, 'src/elements/um-radio.ts'),
        'elements/um-switch': resolve(import.meta.dirname, 'src/elements/um-switch.ts'),
        'elements/um-slider': resolve(import.meta.dirname, 'src/elements/um-slider.ts'),
        'elements/um-toggle-button': resolve(import.meta.dirname, 'src/elements/um-toggle-button.ts'),
        'elements/um-toggle-button-group': resolve(import.meta.dirname, 'src/elements/um-toggle-button-group.ts'),
        'elements/um-textarea': resolve(import.meta.dirname, 'src/elements/um-textarea.ts'),
        'elements/um-card': resolve(import.meta.dirname, 'src/elements/um-card.ts'),
        'elements/um-alert': resolve(import.meta.dirname, 'src/elements/um-alert.ts'),
        'elements/um-avatar': resolve(import.meta.dirname, 'src/elements/um-avatar.ts'),
        'elements/um-badge': resolve(import.meta.dirname, 'src/elements/um-badge.ts'),
        'elements/um-chip': resolve(import.meta.dirname, 'src/elements/um-chip.ts'),
        'elements/um-image': resolve(import.meta.dirname, 'src/elements/um-image.ts'),
        'elements/um-scroll-shadow': resolve(import.meta.dirname, 'src/elements/um-scroll-shadow.ts'),
        'elements/um-snippet': resolve(import.meta.dirname, 'src/elements/um-snippet.ts'),
        'elements/um-user': resolve(import.meta.dirname, 'src/elements/um-user.ts'),
        'elements/um-breadcrumbs': resolve(import.meta.dirname, 'src/elements/um-breadcrumbs.ts'),
        'elements/um-number-input': resolve(import.meta.dirname, 'src/elements/um-number-input.ts'),
        'elements/um-accordion': resolve(import.meta.dirname, 'src/elements/um-accordion.ts'),
        'elements/um-tabs': resolve(import.meta.dirname, 'src/elements/um-tabs.ts'),
        'elements/um-upload': resolve(import.meta.dirname, 'src/elements/um-upload.ts'),
        'elements/um-input-otp': resolve(import.meta.dirname, 'src/elements/um-input-otp.ts'),
        'elements/um-table': resolve(import.meta.dirname, 'src/elements/um-table.ts'),
        register: resolve(import.meta.dirname, 'src/register.ts'),
      },
      formats: ['es'],
    },
    rolldownOptions: {
      external: [/^@umstack\//],
      output: {
        entryFileNames: '[name].js',
      },
    },
  },
})
