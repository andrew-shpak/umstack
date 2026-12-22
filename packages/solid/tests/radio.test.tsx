import { flush } from 'solid-js'
import { render } from '@solidjs/web'
import { afterEach, expect, it } from 'vitest'
import { Radio, RadioGroup } from '../src/radio.js'

let cleanup = () => {}
afterEach(() => { cleanup(); document.body.replaceChildren() })

it('selects the uncontrolled default and restores it on form reset', () => {
  const container = document.createElement('div')
  document.body.append(container)
  cleanup = render(() => (
    <form>
      <RadioGroup name="plan" defaultValue="pro">
        <Radio value="free">Free</Radio>
        <Radio value="pro">Pro</Radio>
      </RadioGroup>
    </form>
  ), container)
  flush()
  const form = container.querySelector('form')!
  const free = container.querySelector<HTMLInputElement>('input[value="free"]')!

  expect(new FormData(form).get('plan')).toBe('pro')
  free.click()
  expect(new FormData(form).get('plan')).toBe('free')
  form.reset()
  expect(new FormData(form).get('plan')).toBe('pro')
})
