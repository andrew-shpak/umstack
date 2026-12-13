import { afterEach, describe, it, expect, beforeAll } from 'vitest'
import {
  UmAlertDialog,
  UmAlertDialogHeader,
  UmAlertDialogHeading,
  UmAlertDialogBody,
  UmAlertDialogFooter,
  UmAlertDialogIcon,
} from '../elements/um-alert-dialog.js'

beforeAll(() => {
  if (!customElements.get('um-alert-dialog')) {
    customElements.define('um-alert-dialog', UmAlertDialog)
  }
  if (!customElements.get('um-alert-dialog-header')) {
    customElements.define('um-alert-dialog-header', UmAlertDialogHeader)
  }
  if (!customElements.get('um-alert-dialog-heading')) {
    customElements.define('um-alert-dialog-heading', UmAlertDialogHeading)
  }
  if (!customElements.get('um-alert-dialog-body')) {
    customElements.define('um-alert-dialog-body', UmAlertDialogBody)
  }
  if (!customElements.get('um-alert-dialog-footer')) {
    customElements.define('um-alert-dialog-footer', UmAlertDialogFooter)
  }
  if (!customElements.get('um-alert-dialog-icon')) {
    customElements.define('um-alert-dialog-icon', UmAlertDialogIcon)
  }
})
afterEach(() => document.body.replaceChildren())

describe('UmAlertDialog', () => {
  it('renders a dialog element with class alert-dialog', () => {
    const el = document.createElement('um-alert-dialog') as UmAlertDialog
    document.body.appendChild(el)

    const dialog = el.querySelector('dialog') as HTMLDialogElement
    expect(dialog).toBeTruthy()
    expect(dialog.className).toBe('alert-dialog')

    el.remove()
  })

  it('defaults size to sm', () => {
    const el = document.createElement('um-alert-dialog') as UmAlertDialog
    document.body.appendChild(el)

    const dialog = el.querySelector('dialog') as HTMLDialogElement
    expect(dialog.dataset.size).toBe('sm')

    el.remove()
  })

  it('sets size data attribute', () => {
    const el = document.createElement('um-alert-dialog') as UmAlertDialog
    el.setAttribute('size', 'lg')
    document.body.appendChild(el)

    const dialog = el.querySelector('dialog') as HTMLDialogElement
    expect(dialog.dataset.size).toBe('lg')

    el.remove()
  })

  it('defaults placement to center', () => {
    const el = document.createElement('um-alert-dialog') as UmAlertDialog
    document.body.appendChild(el)

    const dialog = el.querySelector('dialog') as HTMLDialogElement
    expect(dialog.dataset.placement).toBe('center')

    el.remove()
  })

  it('defaults backdrop to opaque', () => {
    const el = document.createElement('um-alert-dialog') as UmAlertDialog
    document.body.appendChild(el)

    const dialog = el.querySelector('dialog') as HTMLDialogElement
    expect(dialog.dataset.backdrop).toBe('opaque')

    el.remove()
  })

  it('sets backdrop data attribute', () => {
    const el = document.createElement('um-alert-dialog') as UmAlertDialog
    el.setAttribute('backdrop', 'blur')
    document.body.appendChild(el)

    const dialog = el.querySelector('dialog') as HTMLDialogElement
    expect(dialog.dataset.backdrop).toBe('blur')

    el.remove()
  })

  it('sets role to alertdialog', () => {
    const el = document.createElement('um-alert-dialog') as UmAlertDialog
    document.body.appendChild(el)

    const dialog = el.querySelector('dialog') as HTMLDialogElement
    expect(dialog.getAttribute('role')).toBe('alertdialog')

    el.remove()
  })

  it('sets modal semantics without dangling label references', () => {
    const el = document.createElement('um-alert-dialog') as UmAlertDialog
    document.body.appendChild(el)

    const dialog = el.querySelector('dialog') as HTMLDialogElement
    expect(dialog.getAttribute('aria-modal')).toBe('true')
    expect(dialog.getAttribute('aria-labelledby')).toBeNull()
    expect(dialog.getAttribute('aria-describedby')).toBeNull()

    el.remove()
  })

  it('sets disable-animation data attribute', () => {
    const el = document.createElement('um-alert-dialog') as UmAlertDialog
    el.setAttribute('disable-animation', '')
    document.body.appendChild(el)

    const dialog = el.querySelector('dialog') as HTMLDialogElement
    expect(dialog.dataset.disableAnimation).toBe('')

    el.remove()
  })
})

describe('UmAlertDialogHeader', () => {
  it('applies alert-dialog-header class', () => {
    const el = document.createElement('um-alert-dialog-header') as UmAlertDialogHeader
    document.body.appendChild(el)

    expect(el.className).toBe('alert-dialog-header')

    el.remove()
  })
})

describe('UmAlertDialogHeading', () => {
  it('applies alert-dialog-heading class', () => {
    const el = document.createElement('um-alert-dialog-heading') as UmAlertDialogHeading
    document.body.appendChild(el)

    expect(el.className).toBe('alert-dialog-heading')

    el.remove()
  })
})

describe('UmAlertDialogBody', () => {
  it('applies alert-dialog-body class', () => {
    const el = document.createElement('um-alert-dialog-body') as UmAlertDialogBody
    document.body.appendChild(el)

    expect(el.className).toBe('alert-dialog-body')

    el.remove()
  })
})

describe('UmAlertDialogFooter', () => {
  it('applies alert-dialog-footer class', () => {
    const el = document.createElement('um-alert-dialog-footer') as UmAlertDialogFooter
    document.body.appendChild(el)

    expect(el.className).toBe('alert-dialog-footer')

    el.remove()
  })
})

describe('UmAlertDialogIcon', () => {
  it('applies alert-dialog-icon class', () => {
    const el = document.createElement('um-alert-dialog-icon') as UmAlertDialogIcon
    document.body.appendChild(el)

    expect(el.className).toBe('alert-dialog-icon')

    el.remove()
  })

  it('defaults status to default', () => {
    const el = document.createElement('um-alert-dialog-icon') as UmAlertDialogIcon
    document.body.appendChild(el)

    expect(el.dataset.status).toBe('default')

    el.remove()
  })

  it('sets status data attribute', () => {
    const el = document.createElement('um-alert-dialog-icon') as UmAlertDialogIcon
    el.setAttribute('status', 'danger')
    document.body.appendChild(el)

    expect(el.dataset.status).toBe('danger')

    el.remove()
  })

  it('sets aria-hidden', () => {
    const el = document.createElement('um-alert-dialog-icon') as UmAlertDialogIcon
    document.body.appendChild(el)

    expect(el.getAttribute('aria-hidden')).toBe('true')

    el.remove()
  })
})
