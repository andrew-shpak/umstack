import { createEffect, createMemo, createSignal, createUniqueId, onCleanup, onMount, Show, splitProps } from 'solid-js'
import type { JSX } from 'solid-js'
import { CheckboxGroupState, cls } from '@umstack/core'
import type { CheckboxGroupBinding, CheckboxGroupConfiguration, CheckboxGroupSnapshot } from '@umstack/core'
import { CheckboxGroupContext } from './checkbox-group-context.js'
import '@umstack/core/css/checkbox-group'

export interface CheckboxGroupProps extends CheckboxGroupConfiguration, Omit<JSX.FieldsetHTMLAttributes<HTMLFieldSetElement>, 'name' | 'color' | 'onChange'> {
  onValueChange?: (value: string[]) => void
}

export function CheckboxGroup(props: CheckboxGroupProps) {
  const [options, local, rest] = splitProps(props,
    ['value', 'defaultValue', 'required', 'disabled', 'readOnly', 'validationBehavior', 'validationState', 'errorMessage', 'validate', 'name', 'label', 'description', 'orientation', 'color', 'size', 'radius', 'lineThrough', 'disableAnimation'],
    ['children', 'class', 'ref', 'onValueChange', 'aria-describedby'])
  const state = new CheckboxGroupState()
  const [version, setVersion] = createSignal(0)
  const [noValidate, setNoValidate] = createSignal(false)
  const id = `${createUniqueId()}-checkbox-group-helper`
  const inputs = new Set<() => void>()
  let fieldset: HTMLFieldSetElement | undefined
  const snapshot = createMemo<CheckboxGroupSnapshot>(() => {
    version()
    const current = { ...options, validationBehavior: options.validationBehavior ?? (noValidate() ? 'aria' : 'native') }
    state.update(current)
    const invalid = state.invalid
    const helper = invalid ? state.error : options.description
    return { value: state.value, defaultValue: state.defaultValue, invalid, nativeError: state.nativeError,
      helper, helperId: helper ? id : undefined, options: current }
  })
  const syncInputs = () => { for (const sync of inputs) sync() }
  const refresh = () => { setVersion(value => value + 1); syncInputs() }
  const binding: CheckboxGroupBinding = {
    get snapshot() { return snapshot() },
    select(value, checked) {
      snapshot()
      const next = state.select(value, checked)
      if (!next) return
      refresh()
      local.onValueChange?.(next)
    },
    reportInvalid() { state.reportInvalid(); refresh() },
    register(sync) { inputs.add(sync); sync(); return () => { inputs.delete(sync) } },
  }
  createEffect(() => { snapshot(); syncInputs() })
  onMount(() => {
    const form = fieldset?.form
    if (!form) return
    let active = true
    const updateForm = () => setNoValidate(form.noValidate)
    const reset = (event: Event) => queueMicrotask(() => {
      if (!active || event.defaultPrevented) return
      state.reset(); refresh()
    })
    updateForm()
    form.addEventListener('reset', reset)
    const observer = new MutationObserver(updateForm)
    observer.observe(form, { attributes: true, attributeFilter: ['novalidate'] })
    onCleanup(() => { active = false; form.removeEventListener('reset', reset); observer.disconnect() })
  })
  onCleanup(() => inputs.clear())
  return <CheckboxGroupContext.Provider value={binding}>
    <fieldset {...rest} ref={node => { fieldset = node; if (typeof local.ref === 'function') local.ref(node) }}
      class={cls('checkbox-group', local.class)} disabled={options.disabled}
      aria-describedby={[local['aria-describedby'], snapshot().helperId].filter(Boolean).join(' ') || undefined}
      data-invalid={snapshot().invalid || undefined} data-required={options.required || undefined} data-orientation={options.orientation}>
      <Show when={options.label}><legend class="checkbox-group-label">{options.label}</legend></Show>
      <div class="checkbox-group-options">{local.children}</div>
      <Show when={snapshot().helper}><div id={id} class="checkbox-group-helper">{snapshot().helper}</div></Show>
    </fieldset>
  </CheckboxGroupContext.Provider>
}
