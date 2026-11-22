import { on, ref } from '@remix-run/component'
import type { Handle } from '@remix-run/component'
import { cls, mergeAriaIds, NativeSelectController } from '@umstack/core'
import type { AccessibilityProps, InputVariant, SemanticColor, Size, Radius, LabelPlacement, SelectOption } from '@umstack/core'
import '@umstack/core/css/select'

export interface SelectSetup {
  variant?: InputVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  labelPlacement?: LabelPlacement
  clearable?: boolean
}

export interface SelectProps extends AccessibilityProps {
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
  onSelectionChange?: (value: string, label: string) => void
  class?: string
}


export function Select(handle: Handle<SelectProps & { setup?: SelectSetup }>) {
  const setup = handle.props.setup ?? {}

  const { variant, color, size, radius, labelPlacement = 'outside', clearable = false } = setup
  let current: SelectProps = {}
  let controller: NativeSelectController
  return () => {
    const props = handle.props

    current = props
    controller ??= new NativeSelectController({
      defaultValue: props.defaultValue,
      getValue: () => current.value,
      getOptions: () => current.options ?? [],
      isDisabled: () => Boolean(current.disabled),
      onSelectionChange: (value, label) => current.onSelectionChange?.(value, label),
      onUpdate: () => { void handle.update() },
    })
    handle.queueTask(() => controller.sync())
    const { label, name, placeholder, description, errorMessage, options = [], disabled, required } = props
    const value = controller.value
    const id = `${handle.id}-select`
    const helperId = `${id}-helper`
    const labelNode = label ? <label for={id} class="select-label">{label}</label> : null
    return (
      <div class={cls('select-wrapper', props.class)} data-variant={variant} data-color={color}
        data-size={size} data-radius={radius} data-label-placement={labelPlacement}
        data-disabled={disabled ? 'true' : undefined} data-required={required ? 'true' : undefined}
        data-invalid={errorMessage ? 'true' : undefined} data-has-value={value ? 'true' : undefined}>
        {labelPlacement !== 'inside' && labelNode}
        <div class="select-main-wrapper">
          <div class="select-field-wrapper">
            {labelPlacement === 'inside' && labelNode}
            <div class="select-control-row">
              <select id={id} class="select-native" name={name} value={value} disabled={disabled} required={required}
                aria-label={props['aria-label'] ?? (label ? undefined : placeholder)} aria-labelledby={props['aria-labelledby']}
                aria-invalid={errorMessage ? true : undefined}
                aria-describedby={mergeAriaIds(errorMessage || description ? helperId : undefined, props['aria-describedby'])}
                mix={[ref((node: HTMLSelectElement, signal: AbortSignal) => {
                  const dispose = controller.connect(node)
                  signal.addEventListener('abort', dispose, { once: true })
                })]}>
                <option value="">{placeholder ?? ''}</option>
                {value && !options.some(option => option.value === value) && <option value={value} hidden />}
                {options.filter(option => option.value !== '').map(option =>
                  <option key={option.value} value={option.value} disabled={option.disabled}>{option.label}</option>)}
              </select>
              {clearable && !disabled && <button type="button" class="select-clear-btn" aria-label="Clear selection"
                mix={[on('click', () => controller.clear())]}>×</button>}
            </div>
          </div>
          {(errorMessage || description) && <div class="select-helper" id={helperId}>
            <span class={errorMessage ? 'select-error' : 'select-description'}>{errorMessage || description}</span>
          </div>}
        </div>
      </div>
    )
  }
}
