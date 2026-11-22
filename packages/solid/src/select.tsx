import '@umstack/core/css/select'
import { cls, mergeAriaIds, NativeSelectController } from '@umstack/core'
import type { AccessibilityProps, InputVariant, SemanticColor, Size, Radius, LabelPlacement, SelectOption } from '@umstack/core'
import { createSignal, createUniqueId, createEffect, onSettled, For, Show, untrack } from 'solid-js'

export interface SelectProps extends AccessibilityProps {
  variant?: InputVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  labelPlacement?: LabelPlacement
  name?: string
  label?: string
  placeholder?: string
  description?: string
  errorMessage?: string
  value?: string
  defaultValue?: string
  options?: SelectOption[]
  disabled?: boolean
  required?: boolean
  clearable?: boolean
  class?: string
  ref?: (el: HTMLElement) => void
  onSelectionChange?: (value: string, label: string) => void
}


export function Select(props: SelectProps) {
  const [revision, update] = createSignal(0)
  const controller = new NativeSelectController({
    defaultValue: props.defaultValue,
    getValue: () => props.value,
    getOptions: () => props.options ?? [],
    isDisabled: () => Boolean(props.disabled),
    onSelectionChange: (value, label) => props.onSelectionChange?.(value, label),
    onUpdate: () => update(value => value + 1),
  })
  const value = () => { revision(); return controller.value }
  const options = () => props.options ?? []
  const id = createUniqueId()
  const helperId = `${id}-helper`
  let select!: HTMLSelectElement
  onSettled(() => untrack(() => controller.connect(select)))
  createEffect(() => [value(), options()], () => untrack(() => { controller.sync() }))
  const labelNode = () => <Show when={props.label}><label for={id} class="select-label">{props.label}</label></Show>
  return (
    <div ref={props.ref} class={cls('select-wrapper', props.class)} data-variant={props.variant} data-color={props.color}
      data-size={props.size} data-radius={props.radius} data-label-placement={props.labelPlacement ?? 'outside'}
      data-disabled={props.disabled ? 'true' : undefined} data-required={props.required ? 'true' : undefined}
      data-invalid={props.errorMessage ? 'true' : undefined} data-has-value={value() ? 'true' : undefined}>
      <Show when={props.labelPlacement !== 'inside'}>{labelNode()}</Show>
      <div class="select-main-wrapper"><div class="select-field-wrapper">
        <Show when={props.labelPlacement === 'inside'}>{labelNode()}</Show>
        <div class="select-control-row">
          <select ref={select} id={id} class="select-native" name={props.name} value={value()} disabled={props.disabled} required={props.required}
            aria-label={props['aria-label'] ?? (props.label ? undefined : props.placeholder)} aria-labelledby={props['aria-labelledby']}
            aria-invalid={props.errorMessage ? 'true' : undefined}
            aria-describedby={mergeAriaIds(props.errorMessage || props.description ? helperId : undefined, props['aria-describedby'])}>
            <option value="">{props.placeholder ?? ''}</option>
            <Show when={value() && !options().some(option => option.value === value())}><option value={value()} hidden /></Show>
            <For each={options().filter(option => option.value !== '')}>{option =>
              <option value={option.value} disabled={option.disabled}>{option.label}</option>}</For>
          </select>
          <Show when={props.clearable && !props.disabled}><button type="button" class="select-clear-btn" aria-label="Clear selection" onClick={() => controller.clear()}>×</button></Show>
        </div>
      </div>
      <Show when={props.errorMessage || props.description}><div class="select-helper" id={helperId}>
        <span class={props.errorMessage ? 'select-error' : 'select-description'}>{props.errorMessage || props.description}</span>
      </div></Show></div>
    </div>
  )
}
