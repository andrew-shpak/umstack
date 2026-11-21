import { createEffect, createMemo, createSignal, createUniqueId, flush, onCleanup, onSettled, Show, omit, untrack } from 'solid-js'
import type { JSX } from '@solidjs/web'
import { CheckboxGroupState } from '@umstack/core'
import type { CheckboxGroupBinding, CheckboxGroupConfiguration, CheckboxGroupSnapshot } from '@umstack/core'
import { CheckboxGroupContext } from './checkbox-group-context.js'
import { observeFormReset } from './form-reset.js'
import '@umstack/core/css/checkbox-group'

export interface CheckboxGroupProps extends CheckboxGroupConfiguration, Omit<JSX.FieldsetHTMLAttributes<HTMLFieldSetElement>, 'name' | 'color' | 'disabled' | 'onChange'> {
  onValueChange?: (value: string[]) => void
}

export function CheckboxGroup(props: CheckboxGroupProps) {
  const rest = omit(props, 'value', 'defaultValue', 'required', 'disabled', 'readOnly', 'validationBehavior', 'validationState', 'errorMessage', 'validate', 'name', 'label', 'description', 'orientation', 'color', 'size', 'radius', 'lineThrough', 'disableAnimation', 'children', 'class', 'ref', 'onValueChange', 'aria-describedby')
  const state = new CheckboxGroupState()
  const [version, setVersion] = createSignal(0)
  const [noValidate, setNoValidate] = createSignal(false)
  const id = `${createUniqueId()}-checkbox-group-helper`
  const inputs = new Set<() => void>()
  let fieldset: HTMLFieldSetElement | undefined
  const snapshot = createMemo<CheckboxGroupSnapshot>(() => {
    version()
    const current: CheckboxGroupConfiguration = {
      value: props.value, defaultValue: props.defaultValue, required: props.required, disabled: props.disabled,
      readOnly: props.readOnly, validationState: props.validationState, errorMessage: props.errorMessage, validate: props.validate,
      validationBehavior: props.validationBehavior ?? (noValidate() ? 'aria' : 'native'), name: props.name,
      color: props.color, size: props.size, radius: props.radius, lineThrough: props.lineThrough, disableAnimation: props.disableAnimation,
    }
    state.update(current)
    const invalid = state.invalid
    const helper = invalid ? state.error : props.description
    return { value: state.value, defaultValue: state.defaultValue, invalid, nativeError: state.nativeError,
      helper, helperId: helper ? id : undefined, options: current }
  })
  const syncInputs = () => { for (const sync of inputs) sync() }
  const refresh = () => {
    setVersion(value => value + 1)
    // A selection callback can synchronously submit the native form.
    flush()
  }
  const binding: CheckboxGroupBinding = {
    get snapshot() { return snapshot() },
    select(value, checked) {
      snapshot()
      const next = state.select(value, checked)
      if (!next) return
      refresh()
      props.onValueChange?.(next)
    },
    reportInvalid() { state.reportInvalid(); refresh() },
    register(sync) { inputs.add(sync); sync(); return () => { inputs.delete(sync) } },
  }
  createEffect(snapshot, () => untrack(syncInputs))
  onSettled(() => {
    const form = fieldset?.form
    if (!form) return
    const updateForm = () => setNoValidate(form.noValidate)
    const disconnectReset = observeFormReset(form, () => {
      state.reset()
      refresh()
    })
    updateForm()
    const observer = new MutationObserver(updateForm)
    observer.observe(form, { attributes: true, attributeFilter: ['novalidate'] })
    return () => { disconnectReset(); observer.disconnect() }
  })
  onCleanup(() => inputs.clear())
  return <CheckboxGroupContext value={binding}>
    <fieldset {...rest} ref={node => { fieldset = node; untrack(() => { if (typeof props.ref === 'function') props.ref(node) }) }}
      class={['checkbox-group', props.class]} disabled={props.disabled}
      aria-describedby={[props['aria-describedby'], snapshot().helperId].filter(Boolean).join(' ') || undefined}
      data-invalid={snapshot().invalid ? 'true' : undefined} data-required={props.required ? 'true' : undefined} data-orientation={props.orientation}>
      <Show when={props.label}><legend class="checkbox-group-label">{props.label}</legend></Show>
      <div class="checkbox-group-options">{props.children}</div>
      <Show when={snapshot().helper}><div id={id} class="checkbox-group-helper">{snapshot().helper}</div></Show>
    </fieldset>
  </CheckboxGroupContext>
}
