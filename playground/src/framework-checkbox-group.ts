import { createApp, h, reactive } from 'vue'
import { mount, unmount } from 'svelte'
import { Checkbox } from '@umstack/vue/checkbox'
import { CheckboxGroup } from '@umstack/vue/checkbox-group'
import { Form } from '@umstack/vue/form'
import SvelteCheckboxGroupExample from './SvelteCheckboxGroupExample.svelte'

export function mountVueCheckboxGroup(container: HTMLElement): () => void {
  const state = reactive({ value: ['kyiv'], requests: 0, requested: ['kyiv'], accept: true, readOnly: false, disabled: false,
    aria: false, extra: false, cancelReset: false, saved: 'Not submitted' })
  const cities = () => [
    h(Checkbox, { value: 'kyiv' }, { default: () => h('strong', 'Kyiv') }),
    h(Checkbox, { value: 'lviv', radius: 'none', lineThrough: false }, { default: () => 'Lviv' }),
    ...(state.extra ? [h(Checkbox, { key: 'odesa', value: 'odesa', indeterminate: true }, { default: () => 'Odesa' })] : []),
    h(Checkbox, { value: 'kharkiv', disabled: true }, { default: () => 'Kharkiv' }),
  ]
  const toggle = (label: string, key: 'accept' | 'readOnly' | 'disabled' | 'aria' | 'cancelReset') => h('label', [
    h('input', { type: 'checkbox', checked: state[key], onChange: (event: Event) => { state[key] = (event.target as HTMLInputElement).checked } }), ` ${label}`,
  ])
  const app = createApp({ render: () => h('div', { 'data-checkbox-group-demo': 'Vue' }, [
    toggle('Accept selection changes', 'accept'),
    h(CheckboxGroup, { name: 'controlled', label: 'Vue controlled destinations', value: state.value,
      onValueChange: (value: string[]) => { state.requests++; state.requested = value; if (state.accept) state.value = value } }, { default: cities }),
    h('output', { class: 'selection-status', 'aria-live': 'polite' }, `Requested ${state.requested.join(',')}; accepted ${state.value.join(',')}; changes ${state.requests}`),
    h('div', { class: 'showcase__row' }, [toggle('Readonly group', 'readOnly'), toggle('Disabled group', 'disabled'),
      toggle('ARIA validation', 'aria'), toggle('Cancel reset', 'cancelReset'),
      h('button', { type: 'button', onClick: () => { state.extra = !state.extra } }, 'Toggle Odesa'),
    ]),
    h(Form, { validationBehavior: state.aria ? 'aria' : 'native', onSubmit: (event: SubmitEvent) => {
      event.preventDefault(); state.saved = `Saved ${new FormData(event.target as HTMLFormElement).getAll('destinations').join(',') || 'none'}`
    }, onReset: (event: Event) => { if (state.cancelReset) event.preventDefault() } }, {
      default: () => [
        h(CheckboxGroup, { name: 'destinations', label: 'Vue required destinations', defaultValue: ['kyiv'], required: true,
          description: 'Choose at least one destination', readOnly: state.readOnly, disabled: state.disabled,
          orientation: 'horizontal', color: 'success', size: 'lg', radius: 'full', lineThrough: true }, { default: cities }),
        h('button', { type: 'submit' }, 'Save destinations'), h('button', { type: 'reset' }, 'Reset destinations'),
      ],
    }),
    h('output', { class: 'form-status', 'aria-live': 'polite' }, state.saved),
  ]) })
  app.mount(container)
  return () => app.unmount()
}

export function mountSvelteCheckboxGroup(container: HTMLElement): () => void {
  const app = mount(SvelteCheckboxGroupExample, { target: container })
  return () => { void unmount(app) }
}
