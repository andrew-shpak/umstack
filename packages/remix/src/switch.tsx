import { on, ref } from '@remix-run/component'
import type { Handle, RemixNode } from '@remix-run/component'
import { cls } from '@umstack/core'
import type { SemanticColor, Size } from '@umstack/core'
import '@umstack/core/css/switch'

export interface SwitchSetup {
  color?: SemanticColor
  size?: Size
  disableAnimation?: boolean
}

export interface SwitchProps {
  id?: string
  name?: string
  value?: string
  checked?: boolean
  defaultChecked?: boolean
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  onValueChange?: (checked: boolean) => void
  startContent?: RemixNode
  endContent?: RemixNode
  thumbIcon?: RemixNode
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  class?: string
  children?: RemixNode
}

export function Switch(handle: Handle<SwitchProps & { setup?: SwitchSetup }>) {
  const setup = handle.props.setup ?? {}

  let { color = 'primary', size = 'md', disableAnimation } = setup
  let inputElement: HTMLInputElement | undefined
  let selected: boolean | undefined
  let initialChecked = false
  let controlledChecked: boolean | undefined
  let currentChecked = false
  const sync = () => {
    if (inputElement) inputElement.checked = currentChecked
  }

  return () => {
    const {
    id,
    name,
    value,
    checked,
    defaultChecked,
    disabled,
    readOnly,
    required,
    onValueChange,
    startContent,
    endContent,
    thumbIcon,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby,
    class: className,
    children,
  } = handle.props

    if (selected === undefined) {
      selected = defaultChecked ?? false
      initialChecked = selected
    }
    controlledChecked = checked
    currentChecked = checked ?? selected
    let inputValue = value ?? 'on'
    handle.queueTask(sync)

    return (
      <label
        class={cls('switch', className)}
        data-color={color}
        data-size={size}
        data-disabled={disabled ? 'true' : undefined}
        data-readonly={readOnly ? 'true' : undefined}
        {...(disableAnimation && { 'data-disable-animation': '' })}
      >
        <input
          class="switch-input"
          type="checkbox"
          role="switch"
          id={id}
          name={name}
          value={inputValue}
          checked={currentChecked}
          defaultChecked={defaultChecked}
          disabled={disabled}
          readOnly={readOnly}
          aria-readonly={readOnly ? 'true' : undefined}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledby}
          aria-describedby={ariaDescribedby}
          required={required && !readOnly}
          mix={[
            // Readonly stays focusable and submits natively, so block the toggle instead of disabling.
            on('click', event => { if (readOnly) event.preventDefault() }),
            ref((node: HTMLInputElement, signal) => {
              inputElement = node
              sync()
              node.form?.addEventListener('reset', event => {
                queueMicrotask(() => {
                  if (signal.aborted || event.defaultPrevented) return
                  selected = initialChecked
                  currentChecked = controlledChecked ?? selected
                  sync()
                  handle.update()
                })
              }, { signal })
              signal.addEventListener('abort', () => { inputElement = undefined }, { once: true })
            }),
            on('change', event => {
              if (disabled || readOnly) return
              const next = (event.currentTarget as HTMLInputElement).checked
              if (checked === undefined) {
                selected = next
                currentChecked = next
              }
              // Callbacks may submit immediately, including when an owner rejects a request.
              sync()
              onValueChange?.(next)
              sync()
              handle.update()
            }),
          ]}
        />
        <span class="switch-wrapper" aria-hidden="true">
          {startContent && <span class="switch-start-content">{startContent}</span>}
          <span class="switch-thumb">
            {thumbIcon && <span class="switch-thumb-icon">{thumbIcon}</span>}
          </span>
          {endContent && <span class="switch-end-content">{endContent}</span>}
        </span>
        {children && <span class="switch-label">{children}</span>}
      </label>
    )
  }
}
