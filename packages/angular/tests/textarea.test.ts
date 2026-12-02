import '@angular/compiler'
import { createComponent, provideZonelessChangeDetection } from '@angular/core'
import { createApplication } from '@angular/platform-browser'
import { afterEach, expect, it } from 'vitest'
import { UmTextarea } from '../dist/textarea.js'

const cleanups: Array<() => void> = []
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup()
  document.body.replaceChildren()
})

async function mount(inputs: Record<string, unknown>) {
  const app = await createApplication({ providers: [provideZonelessChangeDetection()] })
  const host = document.createElement('div')
  document.body.append(host)
  const ref = createComponent(UmTextarea, { environmentInjector: app.injector, hostElement: host })
  for (const [name, value] of Object.entries({ 'aria-label': 'Notes', value: 'draft', ...inputs })) ref.setInput(name, value)
  app.attachView(ref.hostView)
  cleanups.push(() => { ref.destroy(); app.destroy() })
  const changes: string[] = []
  ref.instance.valueChange.subscribe(value => changes.push(value))
  app.tick()
  return { app, host, changes, clear: () => host.querySelector<HTMLButtonElement>('.clear-button') }
}

it('clears an editable value', async () => {
  const view = await mount({})
  view.clear()!.click(); view.app.tick()
  expect(view.host.querySelector('textarea')!.value).toBe('')
  expect(view.changes).toEqual([''])
})

it.each([{ disabled: true }, { readOnly: true }])('offers no clear action for %o', async state => {
  const view = await mount(state)
  expect(view.clear()).toBeNull()
  expect(view.host.querySelector('textarea')!.value).toBe('draft')
})
