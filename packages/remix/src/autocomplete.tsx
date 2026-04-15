import { on, ref } from '@remix-run/component'
import type { Handle, RemixNode } from '@remix-run/component'
import { cls, xIcon } from '@umstack/core'
import '@umstack/core/css/autocomplete'
import type { InputVariant, SemanticColor, Size, Radius, LabelPlacement, AutocompleteItem } from '@umstack/core'

export interface AutocompleteSetup {
  variant?: InputVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  labelPlacement?: LabelPlacement
  clearable?: boolean
}

export interface AutocompleteProps {
  name?: string
  label?: string
  placeholder?: string
  description?: string
  errorMessage?: string
  value?: string
  defaultValue?: string
  items?: AutocompleteItem[]
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  emptyContent?: string
  startContent?: RemixNode
  endContent?: RemixNode
  onSelectionChange?: (value: string, label: string) => void
  onInputChange?: (value: string) => void
  class?: string
}

export function Autocomplete(handle: Handle, setup: AutocompleteSetup = {}) {
  const { variant, color, size, radius, labelPlacement = 'outside', clearable = false } = setup

  let wrapperEl: HTMLElement | undefined
  let inputEl: HTMLInputElement | undefined
  let listboxEl: HTMLElement | undefined
  let isOpen = false
  let activeIndex = -1
  let inputValue = ''
  let selectedValue = ''
  let hasInitialized = false
  let lastInitialValue: string | undefined
  let currentOnSelectionChange: AutocompleteProps['onSelectionChange']
  let currentOnInputChange: AutocompleteProps['onInputChange']

  const listboxId = `${handle.id}-listbox`
  const anchorName = `--autocomplete-anchor-${handle.id}`

  function syncPopover(show: boolean) {
    if (!listboxEl) return
    try {
      if (show && !listboxEl.matches(':popover-open')) listboxEl.showPopover()
      else if (!show && listboxEl.matches(':popover-open')) listboxEl.hidePopover()
    } catch {}
  }

  async function open() {
    if (isOpen) return
    isOpen = true
    activeIndex = -1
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

  async function selectItem(items: AutocompleteItem[], index: number) {
    const item = items[index]
    if (!item || item.disabled) return
    inputValue = item.label
    selectedValue = item.value
    currentOnSelectionChange?.(item.value, item.label)
    currentOnInputChange?.(item.label)
    await close()
  }

  async function clearInput() {
    inputValue = ''
    selectedValue = ''
    currentOnInputChange?.('')
    inputEl?.focus()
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
    items = [],
    disabled,
    readOnly,
    required,
    emptyContent = 'No results found',
    startContent,
    endContent,
    onSelectionChange,
    onInputChange,
    class: className,
  }: AutocompleteProps) => {
    currentOnSelectionChange = onSelectionChange
    currentOnInputChange = onInputChange

    const nextInitialValue = defaultValue ?? value
    if (!hasInitialized || lastInitialValue !== nextInitialValue) {
      inputValue = nextInitialValue ?? ''
      const match = items.find((i) => i.value === inputValue)
      if (match) {
        selectedValue = match.value
        inputValue = match.label
      }
      hasInitialized = true
      lastInitialValue = nextInitialValue
    }

    const resolvedInputValue = inputValue
    const lowerQuery = resolvedInputValue.toLowerCase()
    const filteredItems = items.filter(
      (item) => !resolvedInputValue || item.label.toLowerCase().includes(lowerQuery),
    )
    const isInvalid = errorMessage != null && errorMessage !== ''
    const isInside = labelPlacement === 'inside'
    const labelEl = label ? <label class="autocomplete-label">{label}</label> : null

    return (
      <div
        class={cls('autocomplete-wrapper', className)}
        data-variant={variant}
        data-color={color}
        data-size={size}
        data-radius={radius}
        data-label-placement={labelPlacement}
        data-disabled={disabled ? 'true' : undefined}
        data-readonly={readOnly ? 'true' : undefined}
        data-required={required ? 'true' : undefined}
        data-invalid={isInvalid ? 'true' : undefined}
        data-has-value={resolvedInputValue ? 'true' : undefined}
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
        <div class="autocomplete-main-wrapper">
          <div
            class="autocomplete-input-wrapper"
            style={`anchor-name: ${anchorName}`}
          >
            {isInside && labelEl}
            <div class="autocomplete-control-row">
              <div class="autocomplete-inner-wrapper">
                {startContent}
                <input
                  class="autocomplete-input"
                  type="text"
                  name={name}
                  value={resolvedInputValue}
                  placeholder={placeholder}
                  disabled={disabled}
                  readOnly={readOnly}
                  required={required}
                  role="combobox"
                  aria-autocomplete="list"
                  aria-expanded={isOpen}
                  aria-haspopup="listbox"
                  aria-controls={listboxId}
                  aria-invalid={isInvalid ? true : undefined}
                  aria-activedescendant={
                    activeIndex >= 0 ? `${listboxId}-option-${activeIndex}` : undefined
                  }
                  autoComplete="off"
                  mix={[
                    ref((node: HTMLInputElement, signal: AbortSignal) => {
                      inputEl = node
                      node.addEventListener('focus', async () => {
                        if (disabled || readOnly) return
                        await open()
                      }, { signal })
                      node.addEventListener('input', async (e: Event) => {
                        const query = (e.target as HTMLInputElement).value
                        inputValue = query
                        selectedValue = ''
                        activeIndex = -1
                        if (!isOpen) isOpen = true
                        await handle.update()
                        syncPopover(true)
                        currentOnInputChange?.(query)
                      }, { signal })
                      node.addEventListener('keydown', async (e: KeyboardEvent) => {
                        switch (e.key) {
                          case 'ArrowDown':
                            e.preventDefault()
                            if (!isOpen) { await open(); return }
                            if (filteredItems.length === 0) return
                            activeIndex = Math.min(activeIndex + 1, filteredItems.length - 1)
                            await handle.update()
                            break
                          case 'ArrowUp':
                            e.preventDefault()
                            if (!isOpen || filteredItems.length === 0) return
                            activeIndex = Math.max(activeIndex - 1, 0)
                            await handle.update()
                            break
                          case 'Enter':
                            if (activeIndex >= 0 && filteredItems[activeIndex]) {
                              e.preventDefault()
                              await selectItem(filteredItems, activeIndex)
                            }
                            break
                          case 'Escape':
                            if (isOpen) { e.preventDefault(); await close() }
                            break
                        }
                      }, { signal })
                      signal.addEventListener('abort', () => { inputEl = undefined })
                    }),
                  ]}
                />
                {endContent}
              </div>
              {clearable && !disabled && !readOnly && (
                <span
                  class="autocomplete-clear"
                  mix={[
                    ref((node: HTMLElement, signal: AbortSignal) => {
                      node.addEventListener('mousedown', (event: MouseEvent) => {
                        event.preventDefault()
                        event.stopPropagation()
                      }, { signal })
                      node.addEventListener('click', (event: MouseEvent) => {
                        event.stopPropagation()
                        void clearInput()
                      }, { signal })
                    }),
                  ]}
                >
                  <button type="button" class="autocomplete-clear-btn" aria-label="Clear input" tabIndex={-1}>
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d={xIcon} />
                    </svg>
                  </button>
                </span>
              )}
              {!readOnly && (
                <span
                  class="autocomplete-icon"
                  aria-hidden="true"
                  mix={[
                    ref((node: HTMLElement, signal: AbortSignal) => {
                      node.addEventListener('mousedown', async (e: MouseEvent) => {
                        e.preventDefault()
                        if (disabled || readOnly) return
                        if (isOpen) await close()
                        else await open()
                        inputEl?.focus()
                      }, { signal })
                    }),
                  ]}
                >
                  <svg viewBox="0 0 16 16" fill="currentColor" width="1em" height="1em">
                    <path d="M4.22 6.22a.75.75 0 0 1 1.06 0L8 8.94l2.72-2.72a.75.75 0 1 1 1.06 1.06l-3.25 3.25a.75.75 0 0 1-1.06 0L4.22 7.28a.75.75 0 0 1 0-1.06Z" />
                  </svg>
                </span>
              )}
            </div>
          </div>
          <div
            id={listboxId}
            class="autocomplete-listbox"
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
            {filteredItems.length > 0 ? (
              <div class="autocomplete-items">
                {filteredItems.map((item, index) => (
                  <div
                    key={item.value}
                    class="autocomplete-item"
                    role="option"
                    id={`${listboxId}-option-${index}`}
                    data-value={item.value}
                    data-disabled={item.disabled ? 'true' : undefined}
                    data-selected={selectedValue === item.value ? 'true' : undefined}
                    data-active={activeIndex === index ? 'true' : undefined}
                    aria-selected={selectedValue === item.value || undefined}
                    mix={[
                      ref((node: HTMLElement, signal: AbortSignal) => {
                        node.addEventListener('mousedown', async (e: MouseEvent) => {
                          e.preventDefault()
                          await selectItem(filteredItems, index)
                        }, { signal })
                      }),
                    ]}
                  >
                    <span class="autocomplete-item-content">
                      {item.label}
                      {item.description && (
                        <span class="autocomplete-item-description">{item.description}</span>
                      )}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div class="autocomplete-empty">{emptyContent}</div>
            )}
          </div>
          {(errorMessage || description) && (
            <div class="autocomplete-helper">
              {errorMessage ? (
                <span class="autocomplete-error">{errorMessage}</span>
              ) : description ? (
                <span class="autocomplete-description">{description}</span>
              ) : null}
            </div>
          )}
        </div>
      </div>
    )
  }
}
