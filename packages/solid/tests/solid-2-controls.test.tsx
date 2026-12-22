import { render } from '@solidjs/web'
import { createSignal, flush } from 'solid-js'
import { afterEach, expect, it, vi } from 'vitest'
import { AccordionItem } from '../src/accordion.js'
import { Checkbox } from '../src/checkbox.js'
import { InputOTP } from '../src/input-otp.js'
import { Tab } from '../src/tabs.js'

const disposers: (() => void)[] = []
afterEach(() => {
  for (const dispose of disposers.splice(0)) dispose()
  document.body.replaceChildren()
})

it('keeps standalone compound items renderable with a missing provider', () => {
  const host = document.createElement('div')
  document.body.append(host)
  disposers.push(render(() => <>
    <AccordionItem title="Standalone accordion">Details</AccordionItem>
    <Tab id="standalone">Standalone tab</Tab>
    <Checkbox>Standalone checkbox</Checkbox>
  </>, host))
  expect(host.querySelector('summary')?.textContent).toContain('Standalone accordion')
  expect(host.querySelector('[role="tab"]')?.textContent).toBe('Standalone tab')
  expect(host.querySelector('input[type="checkbox"]')).not.toBeNull()
})

it('retains indexed OTP inputs and applies a controlled update in the next batch', () => {
  const host = document.createElement('div')
  document.body.append(host)
  const [length, setLength] = createSignal(2)
  const [value, setValue] = createSignal('')
  const notify = vi.fn((next: string) => setValue(next))
  disposers.push(render(() => <InputOTP length={length()} value={value()} onChange={notify} />, host))
  const [first, second] = Array.from(host.querySelectorAll('input')) as [HTMLInputElement, HTMLInputElement]
  expect(first.inputMode).toBe('numeric')
  expect(first.maxLength).toBe(1)

  first.value = '4'
  first.dispatchEvent(new InputEvent('input', { bubbles: true }))
  expect(notify).toHaveBeenCalledExactlyOnceWith('4')
  expect(document.activeElement).toBe(second)
  flush()
  expect(value()).toBe('4')

  setLength(3)
  flush()
  const fields = host.querySelectorAll('input')
  expect(fields).toHaveLength(3)
  expect(fields[0]).toBe(first)
  expect(first.value).toBe('4')
  expect(fields[2]!.getAttribute('aria-label')).toBe('Digit 3 of 3')
})
