import { createApp, h, nextTick, shallowReactive } from 'vue'
import { expect, it, vi } from 'vitest'
import Select from '../src/Select.vue'
import Progress from '../src/Progress.vue'
import ProgressCircle from '../src/ProgressCircle.vue'

it('mounts native controls and preserves select submission, model updates, and reset', async () => {
  const container = document.createElement('div'); document.body.append(container)
  const change = vi.fn()
  const props = shallowReactive({ defaultValue: 'a', name: 'choice', required: true, label: 'Choice', options: [
    { value: 'a', label: 'Alpha' }, { value: 'b', label: 'Beta' },
  ], onSelectionChange: change })
  const app = createApp({ render: () => h('form', [h(Select, props), h(Progress, { value: 50 }), h(ProgressCircle, { value: 75 })]) })
  app.mount(container); await nextTick()
  try {
    const select = container.querySelector('select')!, form = container.querySelector('form')!
    expect(container.querySelector('label')!.htmlFor).toBe(select.id)
    expect(select.value).toBe('a'); expect(container.querySelectorAll('progress')).toHaveLength(2)
    select.value = 'b'; select.dispatchEvent(new Event('change', { bubbles: true })); await nextTick()
    expect(change).toHaveBeenCalledExactlyOnceWith('b', 'Beta')
    expect(new FormData(form).get('choice')).toBe('b')
    props.defaultValue = 'b'; await nextTick(); form.reset(); await Promise.resolve(); await nextTick()
    expect(select.value).toBe('a')
  } finally { app.unmount(); container.remove() }
})
