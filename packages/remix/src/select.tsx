import { on, ref } from '@remix-run/component'
import type { Handle } from '@remix-run/component'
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
  let nativeSelectEl: HTMLSelectElement | undefined
  let isOpen = false
  let activeValue: string | undefined
  let selectedValue = ''
  let hasInitializedValue = false
  let nativeInvalid = false
  let current: SelectProps = {}

  const listboxId = `${handle.id}-listbox`
  const anchorName = `--select-anchor-${handle.id}`

  function value() { return current.value ?? selectedValue }

  function syncNativeValue() {
    if (nativeSelectEl) nativeSelectEl.value = value()
  }

  function enabledOption(direction: 'first' | 'last') {
    const options = current.options ?? []
    if (direction === 'first') return options.find(option => !option.disabled)
    for (let index = options.length - 1; index >= 0; index--) {
      if (!options[index]!.disabled) return options[index]
    }
    return undefined
  }

  function syncPopover(show: boolean) {
    if (!listboxEl) return
    try {
      if (show && !listboxEl.matches(':popover-open')) listboxEl.showPopover()
      else if (!show && listboxEl.matches(':popover-open')) listboxEl.hidePopover()
    } catch {}
  }

  async function open(direction: 'first' | 'last' = 'first') {
    if (isOpen || current.disabled) return
    isOpen = true
    const selected = current.options?.find(option => option.value === value() && !option.disabled)
    activeValue = (selected ?? enabledOption(direction))?.value
    await handle.update()
    syncPopover(isOpen)
  }

  async function close() {
    if (!isOpen) return
    isOpen = false
    activeValue = undefined
    syncPopover(false)
    await handle.update()
  }

  async function selectOption(optionValue: string) {
    const option = current.options?.find(option => option.value === optionValue)
    if (!option || option.disabled || current.disabled) return
    if (current.value === undefined) selectedValue = option.value
    nativeInvalid = false
    syncNativeValue()
    current.onSelectionChange?.(option.value, option.label)
    await close()
    await handle.update()
  }

  async function clearSelection() {
    if (current.disabled) return
    if (current.value === undefined) selectedValue = ''
    nativeInvalid = false
    syncNativeValue()
    current.onSelectionChange?.('', '')
    fieldEl?.focus()
    if (isOpen) {
      await close()
      return
    }
    await handle.update()
  }

  return (props: SelectProps) => {
    current = props
    const {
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
      class: className,
    } = props

    if (!hasInitializedValue) {
      selectedValue = defaultValue ?? ''
      hasInitializedValue = true
    }

    if (disabled && isOpen) {
      isOpen = false
      activeValue = undefined
      syncPopover(false)
    }
    if (isOpen && !options.some(option => option.value === activeValue && !option.disabled)) {
      activeValue = enabledOption('first')?.value
    }
    const activeIndex = isOpen ? options.findIndex(option => option.value === activeValue && !option.disabled) : -1
    const resolvedValue = value ?? selectedValue
    const resolvedLabel = options.find(option => option.value === resolvedValue)?.label ?? ''
    const isInvalid = Boolean(errorMessage) || Boolean(nativeInvalid && required && !disabled && !resolvedValue)
    const isInside = labelPlacement === 'inside'
    const labelEl = label ? <label id={`${handle.id}-label`} class="select-label">{label}</label> : null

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
          <select
            name={name}
            value={resolvedValue}
            disabled={disabled}
            required={required}
            tabIndex={-1}
            aria-hidden="true"
            style="position: absolute; width: 1px; height: 1px; padding: 0; border: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap"
            mix={[ref((node: HTMLSelectElement, signal: AbortSignal) => {
              nativeSelectEl = node
              syncNativeValue()
              node.addEventListener('invalid', event => {
                event.preventDefault()
                nativeInvalid = true
                fieldEl?.focus()
                handle.update()
              }, { signal })
              node.form?.addEventListener('reset', event => {
                queueMicrotask(() => {
                  if (signal.aborted || event.defaultPrevented) return
                  if (current.value === undefined) selectedValue = current.defaultValue ?? ''
                  nativeInvalid = false
                  isOpen = false
                  activeValue = undefined
                  syncPopover(false)
                  syncNativeValue()
                  handle.update()
                })
              }, { signal })
              signal.addEventListener('abort', () => { nativeSelectEl = undefined })
            })]}
          >
            <option value="" />
            {resolvedValue && !options.some(option => option.value === resolvedValue) && <option value={resolvedValue} />}
            {options.map(option => <option key={option.value} value={option.value} disabled={option.disabled}>{option.label}</option>)}
          </select>
          <div
            class="select-field-wrapper"
            style={`anchor-name: ${anchorName}`}
            role="combobox"
            tabIndex={disabled ? -1 : 0}
            data-open={isOpen ? 'true' : undefined}
            aria-expanded={isOpen}
            aria-haspopup="listbox"
            aria-controls={listboxId}
            aria-labelledby={label ? `${handle.id}-label` : undefined}
            aria-describedby={description || errorMessage ? `${handle.id}-helper` : undefined}
            aria-activedescendant={activeIndex >= 0 ? `${listboxId}-option-${activeIndex}` : undefined}
            aria-required={required || undefined}
            aria-invalid={isInvalid ? true : undefined}
            aria-disabled={disabled || undefined}
            mix={[
              ref((node: HTMLElement, signal: AbortSignal) => {
                fieldEl = node
                node.addEventListener('click', async () => {
                  if (current.disabled) return
                  if (isOpen) await close()
                  else await open()
                }, { signal })
                node.addEventListener('keydown', async (e: KeyboardEvent) => {
                  if (current.disabled) return
                  const options = current.options ?? []
                  const activeIndex = options.findIndex(option => option.value === activeValue)
                  switch (e.key) {
                    case 'Enter':
                    case ' ':
                      e.preventDefault()
                      if (isOpen && activeIndex >= 0) {
                        await selectOption(options[activeIndex]!.value)
                      } else {
                        if (isOpen) await close()
                        else await open()
                      }
                      break
                    case 'ArrowDown':
                      e.preventDefault()
                      if (!isOpen) { await open(); return }
                      for (let i = activeIndex + 1; i < options.length; i++) {
                        if (!options[i].disabled) {
                          activeValue = options[i]!.value
                          await handle.update()
                          return
                        }
                      }
                      break
                    case 'ArrowUp':
                      e.preventDefault()
                      if (!isOpen) { await open('last'); return }
                      for (let i = activeIndex - 1; i >= 0; i--) {
                        if (!options[i].disabled) {
                          activeValue = options[i]!.value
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
                            activeValue = options[i]!.value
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
                            activeValue = options[i]!.value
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
                aria-disabled={option.disabled || undefined}
                mix={[
                  ref((node: HTMLElement, signal: AbortSignal) => {
                    node.addEventListener('mousedown', async (e: MouseEvent) => {
                      e.preventDefault()
                      await selectOption(option.value)
                    }, { signal })
                  }),
                ]}
              >
                {option.label}
              </div>
            ))}
          </div>
          {(errorMessage || description) && (
            <div class="select-helper" id={`${handle.id}-helper`}>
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
