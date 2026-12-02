import { render } from '@solidjs/web'
import { expect, it } from 'vitest'
import { NumberInput } from '../src/number-input.js'

it('steps from the current value, keeping its decimals and not jumping to min from zero', () => {
  const container = document.createElement('div'); document.body.append(container)
  const changes: string[] = []
  const dispose = render(() => <NumberInput aria-label="Amount" value="1.25" min={-10} onValueChange={value => changes.push(value)} />, container)
  try {
    const input = container.querySelector('input')!
    const [increase, decrease] = container.querySelectorAll<HTMLButtonElement>('.number-input-stepper')
    increase!.click()
    expect(input.value).toBe('2.25')
    input.value = '0'
    decrease!.click()
    expect(input.value).toBe('-1')
    expect(changes).toEqual(['2.25', '-1'])
  } finally { dispose(); container.remove() }
})
