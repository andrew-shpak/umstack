import '@angular/compiler'
import { createComponent, inputBinding, outputBinding, signal, twoWayBinding } from '@angular/core'
import type { Binding, Type } from '@angular/core'
import { createApplication } from '@angular/platform-browser'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { UmAlertDialog } from '../dist/alert-dialog.js'
import { UmDrawer } from '../dist/drawer.js'
import { UmModal } from '../dist/modal.js'
import { UmModalBody, UmModalHeader } from '../dist/index.js'

const prototype = HTMLDialogElement.prototype
const nativeShow = Object.getOwnPropertyDescriptor(prototype, 'showModal')
const nativeClose = Object.getOwnPropertyDescriptor(prototype, 'close')
const apps: Awaited<ReturnType<typeof createApplication>>[] = []

beforeAll(() => {
  // jsdom supplies dialog state but has no native modal top layer.
  Object.defineProperty(prototype, 'showModal', {
    configurable: true,
    value(this: HTMLDialogElement) { this.open = true },
  })
  Object.defineProperty(prototype, 'close', {
    configurable: true,
    value(this: HTMLDialogElement, value = this.returnValue) {
      if (!this.open) return
      this.returnValue = value
      this.open = false
      queueMicrotask(() => this.dispatchEvent(new Event('close')))
    },
  })
})

afterEach(() => {
  for (const app of apps.splice(0)) app.destroy()
  document.body.replaceChildren()
})

afterAll(() => {
  for (const [name, original] of [['showModal', nativeShow], ['close', nativeClose]] as const) {
    if (original) Object.defineProperty(prototype, name, original)
    else Reflect.deleteProperty(prototype, name)
  }
})

async function mount<T>(component: Type<T>, kind: string, bindings: Binding[] = []) {
  const app = await createApplication()
  apps.push(app)
  const host = document.createElement('div')
  const opener = document.createElement('button')
  const heading = document.createElement('h2')
  heading.className = kind === 'alert-dialog' ? 'alert-dialog-heading' : `${kind}-header`
  const body = document.createElement('form')
  body.className = `${kind}-body`
  body.method = 'dialog'
  body.innerHTML = '<input name="comment"><button value="saved">Save</button>'

  const open = signal(true)
  const openChange = vi.fn<(value: boolean) => void>()
  const ref = createComponent(component, {
    environmentInjector: app.injector,
    hostElement: host,
    projectableNodes: [[heading, body]],
    bindings: [twoWayBinding('open', open), outputBinding('openChange', openChange), ...bindings],
  })
  document.body.append(opener, host)
  opener.focus()
  app.attachView(ref.hostView)
  app.tick()
  const dialog = host.querySelector('dialog')!
  return { app, ref, open, openChange, opener, dialog, heading, body }
}

describe.each([
  ['modal', UmModal],
  ['drawer', UmDrawer],
  ['alert-dialog', UmAlertDialog],
] as const)('Angular %s dialog contract', (kind, component) => {
  it('reconciles native close with one model notification and restores the opener', async () => {
    const { app, ref, open, openChange, dialog, opener } = await mount<UmModal | UmDrawer | UmAlertDialog>(component, kind)
    const subscribed = vi.fn()
    ref.instance.openChange.subscribe(subscribed)
    expect(dialog.open).toBe(true)
    dialog.querySelector('input')!.focus()

    dialog.close('native action')
    await Promise.resolve()
    app.tick()

    expect(open()).toBe(false)
    expect(openChange).toHaveBeenCalledExactlyOnceWith(false)
    expect(subscribed).toHaveBeenCalledExactlyOnceWith(false)
    expect(dialog.returnValue).toBe('native action')
    expect(document.activeElement).toBe(opener)
  })

  it('associates projected content and preserves the form on owner updates', async () => {
    const label = signal<string | undefined>(undefined)
    const { app, ref, open, openChange, dialog, heading, body } = await mount<UmModal | UmDrawer | UmAlertDialog>(component, kind, [
      inputBinding('aria-label', label),
    ])
    const input = body.querySelector('input')!
    input.value = 'course notes'
    expect(heading.id).toBeTruthy()
    expect(body.id).toBeTruthy()
    expect(dialog.getAttribute('aria-labelledby')).toBe(heading.id)
    expect(dialog.getAttribute('aria-describedby')).toBe(body.id)

    label.set('Course review')
    app.tick()
    expect(dialog.getAttribute('aria-label')).toBe('Course review')
    expect(dialog.hasAttribute('aria-labelledby')).toBe(false)
    expect(dialog.querySelector('input')).toBe(input)
    expect(input.value).toBe('course notes')

    open.set(false)
    app.tick()
    expect(dialog.open).toBe(false)
    expect(openChange).not.toHaveBeenCalled()
    open.set(true)
    app.tick()
    expect(dialog.open).toBe(true)
    ref.destroy()
    expect(dialog.open).toBe(false)
    const cancel = new Event('cancel', { cancelable: true })
    dialog.dispatchEvent(cancel)
    expect(cancel.defaultPrevented).toBe(false)
    expect(openChange).not.toHaveBeenCalled()
  })
})

it('keeps a nondismissable Drawer open until an explicit action', async () => {
  const { app, dialog, open, openChange, body } = await mount(UmDrawer, 'drawer', [
    inputBinding('noDismiss', () => true),
  ])
  const cancel = new Event('cancel', { cancelable: true })
  dialog.dispatchEvent(cancel)
  expect(cancel.defaultPrevented).toBe(true)
  expect(open()).toBe(true)

  const submit = new SubmitEvent('submit', { bubbles: true, cancelable: true, submitter: body.querySelector('button')! })
  body.dispatchEvent(submit)
  app.tick()
  expect(submit.defaultPrevented).toBe(true)
  expect(open()).toBe(false)
  expect(openChange).toHaveBeenCalledExactlyOnceWith(false)
  expect(dialog.returnValue).toBe('saved')
})

it('renders Angular Modal compounds as the heading and body without custom elements', async () => {
  const app = await createApplication()
  apps.push(app)
  const heading = createComponent(UmModalHeader, {
    environmentInjector: app.injector,
    projectableNodes: [[document.createTextNode('Course review')]],
  })
  const body = createComponent(UmModalBody, {
    environmentInjector: app.injector,
    projectableNodes: [[document.createTextNode('Check the course details.')]],
  })
  const modal = createComponent(UmModal, {
    environmentInjector: app.injector,
    projectableNodes: [[heading.location.nativeElement, body.location.nativeElement]],
  })
  document.body.append(modal.location.nativeElement)
  for (const ref of [heading, body, modal]) app.attachView(ref.hostView)
  app.tick()

  const dialog = modal.location.nativeElement.querySelector('dialog') as HTMLDialogElement
  expect(dialog.querySelector('um-mdl-header.modal-header')?.textContent).toBe('Course review')
  expect(dialog.querySelector('um-mdl-body.modal-body')?.textContent).toBe('Check the course details.')
  expect(dialog.getAttribute('aria-labelledby')).toBe(heading.location.nativeElement.id)
  expect(dialog.getAttribute('aria-describedby')).toBe(body.location.nativeElement.id)
})
