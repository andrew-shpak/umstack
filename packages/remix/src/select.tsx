import { on, ref } from '@remix-run/component'
import type { Handle, RemixNode } from '@remix-run/component'
import { cls, xIcon } from '@umstack/core'
import '@umstack/core/css/select'
import type { InputVariant, SemanticColor, Size, Radius, LabelPlacement, SelectOption } from '@umstack/core'

export interface SelectSetup {
  variant?: InputVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  labelPlacement?: LabelPlacement
  clearable?: boolean
}

export interface SelectProps {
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

export function Select(handle: Handle, setup: SelectSetup = {}) {
  const { variant, color, size, radius, labelPlacement = 'outside', clearable = false } = setup

  let wrapperEl: HTMLElement | undefined
  let fieldEl: HTMLElement | undefined
  let listboxEl: HTMLElement | undefined
  let isOpen = false
  let activeIndex = -1
  let selectedValue = ''
  let selectedLabel = ''
  let hasInitializedValue = false
  let lastInitialValue: string | undefined
  let currentOnSelectionChange: SelectProps['onSelectionChange']

  const listboxId = `${handle.id}-listbox`
  const anchorName = `--select-anchor-${handle.id}`

  function syncPopover(show: boolean) {
    if (!listboxEl) return
    try {
      if (show && !listboxEl.matches(':popover-open')) listboxEl.showPopover()
      else if (!show && listboxEl.matches(':popover-open')) listboxEl.hidePopover()
    } catch {}
  }

  async function open(options: SelectOption[]) {
    if (isOpen) return
    isOpen = true
    activeIndex = options.findIndex((o) => o.value === selectedValue)
    await handle.update()
    syncPopover(true)
  }

  async function close() {
    if (!isOpen) return
    isOpen = false
    activeIndex = -1
    syncPopover(false)
    await handle.update()
  }

  async function selectOption(options: SelectOption[], index: number) {
    const option = options[index]
    if (!option || option.disabled) return
    selectedValue = option.value
    selectedLabel = option.label
    currentOnSelectionChange?.(option.value, option.label)
    await close()
  }

  async function clearSelection() {
    selectedValue = ''
    selectedLabel = ''
    currentOnSelectionChange?.('', '')
    fieldEl?.focus()
    if (isOpen) {
      await close()
      return
    }
    await handle.update()
  }

  return ({
    name,
    label,
    placeholder,
    description,
    errorMessage,
    value,
    defaultValue,
    options = [],
    disabled,
    required,
    onSelectionChange,
    class: className,
  }: SelectProps) => {
    currentOnSelectionChange = onSelectionChange

    const nextInitialValue = defaultValue ?? value
    if (!hasInitializedValue || lastInitialValue !== nextInitialValue) {
      selectedValue = nextInitialValue ?? ''
      const match = options.find((o) => o.value === selectedValue)
      selectedLabel = match?.label ?? ''
      hasInitializedValue = true
      lastInitialValue = nextInitialValue
    }

    const resolvedValue = selectedValue
    const resolvedLabel = selectedLabel || options.find((o) => o.value === resolvedValue)?.label || ''
    const isInvalid = errorMessage != null && errorMessage !== ''
    const isInside = labelPlacement === 'inside'
    const labelEl = label ? <label class="select-label">{label}</label> : null

    return (
      <div
        class={cls('select-wrapper', className)}
        data-variant={variant}
        data-color={color}
        data-size={size}
        data-radius={radius}
        data-label-placement={labelPlacement}
        data-disabled={disabled ? 'true' : undefined}
        data-required={required ? 'true' : undefined}
        data-invalid={isInvalid ? 'true' : undefined}
        data-has-value={resolvedValue ? 'true' : undefined}
        mix={[
          ref((node: HTMLElement, signal: AbortSignal) => {
            wrapperEl = node
            signal.addEventListener('abort', () => { wrapperEl = undefined })
          }),
          on('focusout', () => {
            requestAnimationFrame(() => {
              if (wrapperEl && !wrapperEl.contains(document.activeElement)) {
                void close()
              }
            })
          }),
        ]}
      >
        {!isInside && labelEl}
        <div class="select-main-wrapper">
          <input type="hidden" name={name} value={resolvedValue} />
          <div
            class="select-field-wrapper"
            style={`anchor-name: ${anchorName}`}
            role="combobox"
            tabIndex={disabled ? -1 : 0}
            data-open={isOpen ? 'true' : undefined}
            aria-expanded={isOpen}
            aria-haspopup="listbox"
            aria-controls={listboxId}
            aria-invalid={isInvalid ? true : undefined}
            aria-disabled={disabled || undefined}
            mix={[
              ref((node: HTMLElement, signal: AbortSignal) => {
                fieldEl = node
                node.addEventListener('click', async () => {
                  if (disabled) return
                  if (isOpen) await close()
                  else await open(options)
                }, { signal })
                node.addEventListener('keydown', async (e: KeyboardEvent) => {
                  if (disabled) return
                  switch (e.key) {
                    case 'Enter':
                    case ' ':
                      e.preventDefault()
                      if (isOpen && activeIndex >= 0) {
                        await selectOption(options, activeIndex)
                      } else {
                        if (isOpen) await close()
                        else await open(options)
                      }
                      break
                    case 'ArrowDown':
                      e.preventDefault()
                      if (!isOpen) { await open(options); return }
                      for (let i = activeIndex + 1; i < options.length; i++) {
                        if (!options[i].disabled) {
                          activeIndex = i
                          await handle.update()
                          return
                        }
                      }
                      break
                    case 'ArrowUp':
                      e.preventDefault()
                      if (!isOpen) { await open(options); return }
                      for (let i = activeIndex - 1; i >= 0; i--) {
                        if (!options[i].disabled) {
                          activeIndex = i
                          await handle.update()
                          return
                        }
                      }
                      break
                    case 'Escape':
                      if (isOpen) { e.preventDefault(); await close() }
                      break
                    case 'Home':
                      if (isOpen) {
                        e.preventDefault()
                        for (let i = 0; i < options.length; i++) {
                          if (!options[i].disabled) {
                            activeIndex = i
                            await handle.update()
                            return
                          }
                        }
                      }
                      break
                    case 'End':
                      if (isOpen) {
                        e.preventDefault()
                        for (let i = options.length - 1; i >= 0; i--) {
                          if (!options[i].disabled) {
                            activeIndex = i
                            await handle.update()
                            return
                          }
                        }
                      }
                      break
                  }
                }, { signal })
                signal.addEventListener('abort', () => { fieldEl = undefined })
              }),
            ]}
          >
            {isInside && labelEl}
            <div class="select-control-row">
              <span class={resolvedLabel ? 'select-value' : 'select-value select-placeholder'}>
                {resolvedLabel || placeholder || ''}
              </span>
              {clearable && !disabled && (
                <span
                  class="select-clear"
                  mix={[
                    ref((node: HTMLElement, signal: AbortSignal) => {
                      node.addEventListener('mousedown', (event: MouseEvent) => {
                        event.preventDefault()
                        event.stopPropagation()
                      }, { signal })
                      node.addEventListener('click', (event: MouseEvent) => {
                        event.stopPropagation()
                        void clearSelection()
                      }, { signal })
                    }),
                  ]}
                >
                  <button type="button" class="select-clear-btn" aria-label="Clear selection" tabIndex={-1}>
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d={xIcon} />
                    </svg>
                  </button>
                </span>
              )}
              <span class="select-icon" aria-hidden="true">
                <svg viewBox="0 0 16 16" fill="currentColor" width="1em" height="1em">
                  <path d="M4.22 6.22a.75.75 0 0 1 1.06 0L8 8.94l2.72-2.72a.75.75 0 1 1 1.06 1.06l-3.25 3.25a.75.75 0 0 1-1.06 0L4.22 7.28a.75.75 0 0 1 0-1.06Z" />
                </svg>
              </span>
            </div>
          </div>
          <div
            id={listboxId}
            class="select-listbox"
            popover="manual"
            role="listbox"
            style={`position-anchor: ${anchorName}`}
            mix={[
              ref((node: HTMLElement, signal: AbortSignal) => {
                listboxEl = node
                signal.addEventListener('abort', () => { listboxEl = undefined })
              }),
            ]}
          >
            {options.map((option, index) => (
              <div
                key={option.value}
                class="select-option"
                role="option"
                id={`${listboxId}-option-${index}`}
                data-value={option.value}
                data-disabled={option.disabled ? 'true' : undefined}
                data-selected={resolvedValue === option.value ? 'true' : undefined}
                data-active={activeIndex === index ? 'true' : undefined}
                aria-selected={resolvedValue === option.value || undefined}
                mix={[
                  ref((node: HTMLElement, signal: AbortSignal) => {
                    node.addEventListener('mousedown', async (e: MouseEvent) => {
                      e.preventDefault()
                      await selectOption(options, index)
                    }, { signal })
                  }),
                ]}
              >
                {option.label}
              </div>
            ))}
          </div>
          {(errorMessage || description) && (
            <div class="select-helper">
              {errorMessage ? (
                <span class="select-error">{errorMessage}</span>
              ) : description ? (
                <span class="select-description">{description}</span>
              ) : null}
            </div>
          )}
        </div>
      </div>
    )
  }
}
