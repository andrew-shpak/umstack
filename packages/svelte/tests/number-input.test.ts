import { flushSync, mount, unmount } from 'svelte'
import { expect, it } from 'vitest'
import NumberInput from '../src/NumberInput.svelte'

it('steps from the current value, keeping its decimals and not jumping to min from zero', async () => {
  const container = document.createElement('div'); document.body.append(container)
  const changes: string[] = []
  const app = mount(NumberInput, {
    target: container,
    props: { 'aria-label': 'Amount', value: '1.25', min: -10, onvaluechange: (value: string) => changes.push(value) },
  })
  try {
    flushSync()
    const input = container.querySelector('input')!
    const [increase, decrease] = container.querySelectorAll<HTMLButtonElement>('.number-input-stepper')
    increase!.click(); flushSync()
    expect(input.value).toBe('2.25')
    input.value = '0'
    decrease!.click(); flushSync()
    expect(input.value).toBe('-1')
    expect(changes).toEqual(['2.25', '-1'])
  } finally { await unmount(app); container.remove() }
})
