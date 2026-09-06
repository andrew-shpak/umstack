import { createApp, h, nextTick, shallowReactive } from 'vue'
import { checkboxGroupContract } from '../../core/test-support/checkbox-group-contract.js'
import { CheckboxGroup } from '../src/checkbox-group.js'
import { Checkbox } from '../src/checkbox.js'

checkboxGroupContract('Vue', async initial => {
  const container = document.createElement('div')
  document.body.append(container)
  const options = shallowReactive({ ...initial })
  const app = createApp({ render: () => h('form', { noValidate: options.noValidate }, [
    h(CheckboxGroup, options.group, { default: () => [
      ...options.items!.map(item => h('div', { key: item.value }, [h(Checkbox, item, { default: () => h('strong', item.label ?? item.value) })])),
      options.nested ? h(CheckboxGroup, { name: 'inner', label: 'Inner', description: 'Inner help' }, {
        default: () => h(Checkbox, { value: 'a' }, { default: () => 'Inner a' }),
      }) : null,
    ] }),
    h('button', { type: 'submit' }, 'Submit'), h('button', { type: 'reset' }, 'Reset'),
  ]) })
  const flush = async () => { await nextTick(); await Promise.resolve(); await nextTick(); await nextTick() }
  app.mount(container)
  await flush()
  return { container, flush, update: async next => { Object.assign(options, next); await flush() }, destroy: () => app.unmount() }
})
