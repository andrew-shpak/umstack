import '@umstack/core/css/autocomplete'
import { createSignal, createUniqueId, onSettled, createMemo, untrack } from 'solid-js'
import type { JSX } from '@solidjs/web'
import { xIcon } from '@umstack/core'
import type { InputVariant, SemanticColor, Size, Radius, LabelPlacement, AutocompleteItem } from '@umstack/core'

export interface AutocompleteProps {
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
  items?: AutocompleteItem[]
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  clearable?: boolean
  emptyContent?: string
  startContent?: JSX.Element
  endContent?: JSX.Element
  class?: string
  ref?: (el: HTMLElement) => void
  onSelectionChange?: (value: string, label: string) => void
  onInputChange?: (value: string) => void
}

const AUTOCOMPLETE_LOCAL_KEYS = [
  'variant', 'color', 'size', 'radius', 'labelPlacement',
  'name', 'label', 'placeholder', 'description', 'errorMessage',
  'value', 'defaultValue', 'items', 'disabled', 'readOnly',
  'required', 'clearable', 'emptyContent', 'startContent', 'endContent',
  'class', 'ref', 'onSelectionChange', 'onInputChange',
] as const

export function Autocomplete(props: AutocompleteProps) {

  const autoId = createUniqueId()
  const listboxId = `autocomplete-listbox-${autoId}`
  const anchorName = `--autocomplete-anchor-${autoId}`

  const isControlled = () => props.value !== undefined
  const [internalValue, setInternalValue] = createSignal(untrack(() => props.defaultValue ?? ''))
  const resolvedInputValue = () => isControlled() ? (props.value ?? '') : internalValue()
  const items = () => props.items ?? []

  const filteredItems = createMemo(() => {
    const query = resolvedInputValue().toLowerCase()
    return items().filter(
      (item) => !resolvedInputValue() || item.label.toLowerCase().includes(query),
    )
  })

  const [selectedValue, setSelectedValue] = createSignal('')
  const [isOpen, setIsOpen] = createSignal(false)
  const [activeIndex, setActiveIndex] = createSignal(-1)

  let wrapperEl!: HTMLDivElement
  let inputEl!: HTMLInputElement
  let listboxEl!: HTMLDivElement

  const isInvalid = () => props.errorMessage != null && props.errorMessage !== ''
  const isInside = () => props.labelPlacement === 'inside'
  const emptyContent = () => props.emptyContent ?? 'No results found'

  function syncPopover(show: boolean) {
    if (!listboxEl) return
    try {
      if (show && !listboxEl.matches(':popover-open')) listboxEl.showPopover()
      else if (!show && listboxEl.matches(':popover-open')) listboxEl.hidePopover()
    } catch {}
  }

  function open() {
    if (isOpen()) return
    setIsOpen(true)
    setActiveIndex(-1)
    syncPopover(true)
  }

  function close() {
    if (!isOpen()) return
    setIsOpen(false)
    setActiveIndex(-1)
    syncPopover(false)
  }

  function selectItem(index: number) {
    const item = filteredItems()[index]
    if (!item || item.disabled) return
    if (!isControlled()) setInternalValue(item.label)
    setSelectedValue(item.value)
    props.onSelectionChange?.(item.value, item.label)
    props.onInputChange?.(item.label)
    close()
  }

  function clearInput() {
    if (!isControlled()) setInternalValue('')
    setSelectedValue('')
    props.onInputChange?.('')
    inputEl?.focus()
  }

  function handleInput(e: Event) {
    const query = (e.target as HTMLInputElement).value
    if (!isControlled()) setInternalValue(query)
    setSelectedValue('')
    setActiveIndex(-1)
    if (!isOpen()) {
      setIsOpen(true)
      syncPopover(true)
    }
    props.onInputChange?.(query)
  }

  function handleKeyDown(e: KeyboardEvent) {
    const items = filteredItems()
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        if (!isOpen()) { open(); return }
        if (items.length === 0) return
        setActiveIndex((prev) => Math.min(prev + 1, items.length - 1))
        break
      case 'ArrowUp':
        e.preventDefault()
        if (!isOpen() || items.length === 0) return
        setActiveIndex((prev) => Math.max(prev - 1, 0))
        break
      case 'Enter':
        if (activeIndex() >= 0 && items[activeIndex()]) {
          e.preventDefault()
          selectItem(activeIndex())
        }
        break
      case 'Escape':
        if (isOpen()) { e.preventDefault(); close() }
        break
    }
  }

  onSettled(() => {
    wrapperEl.addEventListener('focusout', () => {
      requestAnimationFrame(() => {
        if (wrapperEl && !wrapperEl.contains(document.activeElement)) {
          close()
        }
      })
    })
  })

  const labelEl = () => props.label ? <label class="autocomplete-label">{props.label}</label> : null

  return (
    <div
      ref={(node: HTMLDivElement) => {
        wrapperEl = node
        props.ref?.(node)
      }}
      class={props.class ? `autocomplete-wrapper ${props.class}` : 'autocomplete-wrapper'}
      data-variant={props.variant}
      data-color={props.color}
      data-size={props.size}
      data-radius={props.radius}
      data-label-placement={props.labelPlacement}
      data-disabled={props.disabled ? 'true' : undefined}
      data-readonly={props.readOnly ? 'true' : undefined}
      data-required={props.required ? 'true' : undefined}
      data-invalid={isInvalid() ? 'true' : undefined}
      data-has-value={resolvedInputValue() ? 'true' : undefined}
    >
      {!isInside() && labelEl()}
      <div class="autocomplete-main-wrapper">
        <div
          class="autocomplete-input-wrapper"
          style={`anchor-name: ${anchorName}`}
        >
          {isInside() && labelEl()}
          <div class="autocomplete-control-row">
            <div class="autocomplete-inner-wrapper">
              {props.startContent}
              <input
                ref={inputEl!}
                class="autocomplete-input"
                type="text"
                name={props.name}
                value={resolvedInputValue()}
                placeholder={props.placeholder}
                disabled={props.disabled}
                readonly={props.readOnly}
                required={props.required}
                role="combobox"
                aria-autocomplete="list"
                aria-expanded={isOpen() ? 'true' : 'false'}
                aria-haspopup="listbox"
                aria-controls={listboxId}
                aria-invalid={isInvalid() ? 'true' : undefined}
                aria-activedescendant={
                  activeIndex() >= 0 ? `${listboxId}-option-${activeIndex()}` : undefined
                }
                autocomplete="off"
                onFocus={() => {
                  if (props.disabled || props.readOnly) return
                  open()
                }}
                onInput={handleInput}
                onKeyDown={handleKeyDown}
              />
              {props.endContent}
            </div>
            {props.clearable && !props.disabled && !props.readOnly && (
              <span
                class="autocomplete-clear"
                onMouseDown={(e: MouseEvent) => { e.preventDefault(); e.stopPropagation() }}
                onClick={(e: MouseEvent) => { e.stopPropagation(); clearInput() }}
              >
                <button type="button" class="autocomplete-clear-btn" aria-label="Clear input" tabindex={-1}>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d={xIcon} />
                  </svg>
                </button>
              </span>
            )}
            {!props.readOnly && (
              <span
                class="autocomplete-icon"
                aria-hidden="true"
                onMouseDown={(e: MouseEvent) => {
                  e.preventDefault()
                  if (props.disabled || props.readOnly) return
                  if (isOpen()) close()
                  else open()
                  inputEl?.focus()
                }}
              >
                <svg viewBox="0 0 16 16" fill="currentColor" width="1em" height="1em">
                  <path d="M4.22 6.22a.75.75 0 0 1 1.06 0L8 8.94l2.72-2.72a.75.75 0 1 1 1.06 1.06l-3.25 3.25a.75.75 0 0 1-1.06 0L4.22 7.28a.75.75 0 0 1 0-1.06Z" />
                </svg>
              </span>
            )}
          </div>
        </div>
        <div
          ref={listboxEl!}
          id={listboxId}
          class="autocomplete-listbox"
          popover="manual"
          role="listbox"
          style={`position-anchor: ${anchorName}`}
        >
          {filteredItems().length > 0 ? (
            <div class="autocomplete-items">
              {filteredItems().map((item, index) => (
                <div
                  class="autocomplete-item"
                  role="option"
                  id={`${listboxId}-option-${index}`}
                  data-value={item.value}
                  data-disabled={item.disabled ? 'true' : undefined}
                  data-selected={selectedValue() === item.value ? 'true' : undefined}
                  data-active={activeIndex() === index ? 'true' : undefined}
                  aria-selected={selectedValue() === item.value ? 'true' : undefined}
                  onMouseDown={(e: MouseEvent) => {
                    e.preventDefault()
                    selectItem(index)
                  }}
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
            <div class="autocomplete-empty">{emptyContent()}</div>
          )}
        </div>
        {(props.errorMessage || props.description) && (
          <div class="autocomplete-helper">
            {props.errorMessage ? (
              <span class="autocomplete-error">{props.errorMessage}</span>
            ) : props.description ? (
              <span class="autocomplete-description">{props.description}</span>
            ) : null}
          </div>
        )}
      </div>
    </div>
  )
}
