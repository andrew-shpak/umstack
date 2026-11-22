import '@umstack/core/css/select'
import { cls, mergeAriaIds, NativeSelectController } from '@umstack/core'
import type { AccessibilityProps, InputVariant, SemanticColor, Size, Radius, LabelPlacement, SelectOption } from '@umstack/core'
import { useRef, useState, useLayoutEffect, useId, type Ref } from 'react'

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
  className?: string
  ref?: Ref<HTMLElement>
  onSelectionChange?: (value: string, label: string) => void
}


export function Select(props: SelectProps) {
  const current = useRef(props)
  current.current = props
  const [, update] = useState(0)
  const [controller] = useState(() => new NativeSelectController({
    defaultValue: props.defaultValue,
    getValue: () => current.current.value,
    getOptions: () => current.current.options ?? [],
    isDisabled: () => Boolean(current.current.disabled),
    onSelectionChange: (value, label) => current.current.onSelectionChange?.(value, label),
    onUpdate: () => update(revision => revision + 1),
  }))
  const selectRef = useRef<HTMLSelectElement>(null)
  useLayoutEffect(() => controller.connect(selectRef.current!), [controller])
  useLayoutEffect(() => controller.sync())
  const id = useId()
  const helperId = `${id}-helper`
  const { label, name, placeholder, description, errorMessage, disabled, required, options = [],
    variant, color, size, radius, clearable, labelPlacement = 'outside', ref, className } = props
  const value = controller.value
  const labelNode = label ? <label htmlFor={id} className="select-label">{label}</label> : null
  return (
    <div ref={ref as Ref<HTMLDivElement>} className={cls('select-wrapper', className)} data-variant={variant} data-color={color}
      data-size={size} data-radius={radius} data-label-placement={labelPlacement}
      data-disabled={disabled ? 'true' : undefined} data-required={required ? 'true' : undefined}
      data-invalid={errorMessage ? 'true' : undefined} data-has-value={value ? 'true' : undefined}>
      {labelPlacement !== 'inside' && labelNode}
      <div className="select-main-wrapper">
        <div className="select-field-wrapper">
          {labelPlacement === 'inside' && labelNode}
          <div className="select-control-row">
            <select ref={selectRef} id={id} className="select-native" name={name} value={value}
              onChange={() => { /* NativeSelectController synchronizes before notifying consumers. */ }}
              disabled={disabled} required={required} aria-label={props['aria-label'] ?? (label ? undefined : placeholder)}
              aria-labelledby={props['aria-labelledby']} aria-invalid={errorMessage ? true : undefined}
              aria-describedby={mergeAriaIds(errorMessage || description ? helperId : undefined, props['aria-describedby'])}>
              <option value="">{placeholder ?? ''}</option>
              {value && !options.some(option => option.value === value) && <option value={value} hidden />}
              {options.filter(option => option.value !== '').map(option =>
                <option key={option.value} value={option.value} disabled={option.disabled}>{option.label}</option>)}
            </select>
            {clearable && !disabled && <button type="button" className="select-clear-btn" aria-label="Clear selection" onClick={() => controller.clear()}>×</button>}
          </div>
        </div>
        {(errorMessage || description) && <div className="select-helper" id={helperId}>
          <span className={errorMessage ? 'select-error' : 'select-description'}>{errorMessage || description}</span>
        </div>}
      </div>
    </div>
  )
}
