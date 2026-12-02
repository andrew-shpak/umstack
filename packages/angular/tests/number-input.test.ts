import '@angular/compiler'
import { createComponent, provideZonelessChangeDetection } from '@angular/core'
import { createApplication } from '@angular/platform-browser'
import { afterEach, expect, it } from 'vitest'
import { UmNumberInput } from '../dist/number-input.js'

const cleanups: Array<() => void> = []
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup()
  document.body.replaceChildren()
})

it('steps from the current value, keeping its decimals and not jumping to min from zero', async () => {
  const app = await createApplication({ providers: [provideZonelessChangeDetection()] })
  const host = document.createElement('div')
  document.body.append(host)
  const ref = createComponent(UmNumberInput, { environmentInjector: app.injector, hostElement: host })
  ref.setInput('aria-label', 'Amount')
  ref.setInput('min', -10)
  ref.setInput('value', '1.25')
  app.attachView(ref.hostView)
  cleanups.push(() => { ref.destroy(); app.destroy() })
  const changes: string[] = []
  ref.instance.valueChange.subscribe(value => changes.push(value))
  app.tick()

  const input = host.querySelector('input')!
  const [increase, decrease] = host.querySelectorAll<HTMLButtonElement>('.number-input-stepper')
  increase!.click(); app.tick()
  expect(input.value).toBe('2.25')
  input.value = '0'
  decrease!.click(); app.tick()
  expect(input.value).toBe('-1')
  expect(changes).toEqual(['2.25', '-1'])
})
