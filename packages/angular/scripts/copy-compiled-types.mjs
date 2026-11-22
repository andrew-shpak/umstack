import { copyFileSync } from 'node:fs'
for (const name of [
  'empty-state',
  'stat',
  'nav-link',
  'copy-button',
  'search-input',
  'stepper',
  'stepper-item',
  'switch',
  'select',
  'modal',
  'modal-header',
  'modal-body',
  'modal-footer',
  'drawer',
  'alert-dialog',
]) {
  copyFileSync(
    `.angular-build/${name}.component.d.ts`,
    `dist/${name}.component.d.ts`,
  )
}
