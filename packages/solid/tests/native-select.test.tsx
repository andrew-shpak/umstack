import { render } from 'solid-js/web'
import { expect, it, vi } from 'vitest'
import { Select } from '../src/select.js'
import { Progress } from '../src/progress.js'
import { ProgressCircle } from '../src/progress-circle.js'

it('uses native controls and synchronizes selection before callbacks and on reset', async () => {
  const container = document.createElement('div'); document.body.append(container)
  const change = vi.fn(() => new FormData(container.querySelector('form')!).get('choice'))
  const dispose = render(() => <form><Select name="choice" label="Choice" defaultValue="a" options={[
    { value: 'a', label: 'Alpha' }, { value: 'b', label: 'Beta' },
  ]} onSelectionChange={change} /><Progress value={50} /><ProgressCircle value={75} /></form>, container)
  try {
    const select = container.querySelector('select')!, form = container.querySelector('form')!
    expect(container.querySelector('label')!.htmlFor).toBe(select.id)
    expect(select.value).toBe('a'); expect(container.querySelectorAll('progress')).toHaveLength(2)
    select.value = 'b'; select.dispatchEvent(new Event('change', { bubbles: true }))
    expect(change).toHaveBeenCalledExactlyOnceWith('b', 'Beta')
    expect(change.mock.results[0]?.value).toBe('b')
    form.reset(); await Promise.resolve(); expect(select.value).toBe('a')
  } finally { dispose(); container.remove() }
})
