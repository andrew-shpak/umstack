import '@umstack/core/css/select'
import { splitProps, createSignal, createUniqueId, onMount, createMemo } from 'solid-js'
import type { JSX } from 'solid-js'
import { xIcon } from '@umstack/core'
import type { InputVariant, SemanticColor, Size, Radius, LabelPlacement, SelectOption } from '@umstack/core'

export interface SelectProps {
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

const SELECT_LOCAL_KEYS = [
  'variant', 'color', 'size', 'radius', 'labelPlacement',
  'name', 'label', 'placeholder', 'description', 'errorMessage',
  'value', 'defaultValue', 'options', 'disabled', 'required',
  'clearable', 'class', 'ref', 'onSelectionChange',
] as const

export function Select(props: SelectProps) {
  const [local] = splitProps(props, [...SELECT_LOCAL_KEYS])

  const autoId = createUniqueId()
  const listboxId = `select-listbox-${autoId}`
  const anchorName = `--select-anchor-${autoId}`

  const isControlled = () => local.value !== undefined
  const [internalValue, setInternalValue] = createSignal(local.defaultValue ?? '')
  const resolvedValue = () => isControlled() ? (local.value ?? '') : internalValue()
  const options = () => local.options ?? []
  const resolvedLabel = createMemo(() => {
    const val = resolvedValue()
    return options().find((o) => o.value === val)?.label ?? ''
  })

  const [isOpen, setIsOpen] = createSignal(false)
  const [activeIndex, setActiveIndex] = createSignal(-1)

  let wrapperEl!: HTMLDivElement
  let fieldEl!: HTMLDivElement
  let listboxEl!: HTMLDivElement

  const isInvalid = () => local.errorMessage != null && local.errorMessage !== ''
  const isInside = () => local.labelPlacement === 'inside'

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
    setActiveIndex(options().findIndex((o) => o.value === resolvedValue()))
    syncPopover(true)
  }

  function close() {
    if (!isOpen()) return
    setIsOpen(false)
    setActiveIndex(-1)
    syncPopover(false)
  }

  function selectOption(index: number) {
    const opt = options()[index]
    if (!opt || opt.disabled) return
    if (!isControlled()) setInternalValue(opt.value)
    local.onSelectionChange?.(opt.value, opt.label)
    close()
  }

  function clearSelection() {
    if (!isControlled()) setInternalValue('')
    local.onSelectionChange?.('', '')
    close()
    fieldEl?.focus()
  }

  function handleKeyDown(e: KeyboardEvent) {
    if (local.disabled) return
    const opts = options()
    switch (e.key) {
      case 'Enter':
      case ' ':
        e.preventDefault()
        if (isOpen() && activeIndex() >= 0) selectOption(activeIndex())
        else { if (isOpen()) close(); else open() }
        break
      case 'ArrowDown':
        e.preventDefault()
        if (!isOpen()) { open(); return }
        for (let i = activeIndex() + 1; i < opts.length; i++) {
          if (!opts[i].disabled) { setActiveIndex(i); return }
        }
        break
      case 'ArrowUp':
        e.preventDefault()
        if (!isOpen()) { open(); return }
        for (let i = activeIndex() - 1; i >= 0; i--) {
          if (!opts[i].disabled) { setActiveIndex(i); return }
        }
        break
      case 'Escape':
        if (isOpen()) { e.preventDefault(); close() }
        break
      case 'Home':
        if (isOpen()) {
          e.preventDefault()
          for (let i = 0; i < opts.length; i++) {
            if (!opts[i].disabled) { setActiveIndex(i); return }
          }
        }
        break
      case 'End':
        if (isOpen()) {
          e.preventDefault()
          for (let i = opts.length - 1; i >= 0; i--) {
            if (!opts[i].disabled) { setActiveIndex(i); return }
          }
        }
        break
    }
  }

  onMount(() => {
    wrapperEl.addEventListener('focusout', () => {
      requestAnimationFrame(() => {
        if (wrapperEl && !wrapperEl.contains(document.activeElement)) {
          close()
        }
      })
    })
  })

  const labelEl = () => local.label ? <label class="select-label">{local.label}</label> : null

  return (
    <div
      ref={(node: HTMLDivElement) => {
        wrapperEl = node
        local.ref?.(node)
      }}
      class={local.class ? `select-wrapper ${local.class}` : 'select-wrapper'}
      data-variant={local.variant}
      data-color={local.color}
      data-size={local.size}
      data-radius={local.radius}
      data-label-placement={local.labelPlacement}
      data-disabled={local.disabled ? 'true' : undefined}
      data-required={local.required ? 'true' : undefined}
      data-invalid={isInvalid() ? 'true' : undefined}
      data-has-value={resolvedValue() ? 'true' : undefined}
    >
      {!isInside() && labelEl()}
      <div class="select-main-wrapper">
        <input type="hidden" name={local.name} value={resolvedValue()} />
        <div
          ref={fieldEl!}
          class="select-field-wrapper"
          style={`anchor-name: ${anchorName}`}
          role="combobox"
          tabIndex={local.disabled ? -1 : 0}
          data-open={isOpen() ? 'true' : undefined}
          aria-expanded={isOpen()}
          aria-haspopup="listbox"
          aria-controls={listboxId}
          aria-invalid={isInvalid() || undefined}
          aria-disabled={local.disabled || undefined}
          onClick={() => {
            if (local.disabled) return
            if (isOpen()) close()
            else open()
          }}
          onKeyDown={handleKeyDown}
        >
          {isInside() && labelEl()}
          <div class="select-control-row">
            <span class={resolvedLabel() ? 'select-value' : 'select-value select-placeholder'}>
              {resolvedLabel() || local.placeholder || ''}
            </span>
            {local.clearable && !local.disabled && (
              <span
                class="select-clear"
                onMouseDown={(e: MouseEvent) => { e.preventDefault(); e.stopPropagation() }}
                onClick={(e: MouseEvent) => { e.stopPropagation(); clearSelection() }}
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
          ref={listboxEl!}
          id={listboxId}
          class="select-listbox"
          popover="manual"
          role="listbox"
          style={`position-anchor: ${anchorName}`}
        >
          {options().map((option, index) => (
            <div
              class="select-option"
              role="option"
              id={`${listboxId}-option-${index}`}
              data-value={option.value}
              data-disabled={option.disabled ? 'true' : undefined}
              data-selected={resolvedValue() === option.value ? 'true' : undefined}
              data-active={activeIndex() === index ? 'true' : undefined}
              aria-selected={resolvedValue() === option.value || undefined}
              onMouseDown={(e: MouseEvent) => {
                e.preventDefault()
                selectOption(index)
              }}
            >
              {option.label}
            </div>
          ))}
        </div>
        {(local.errorMessage || local.description) && (
          <div class="select-helper">
            {local.errorMessage ? (
              <span class="select-error">{local.errorMessage}</span>
            ) : local.description ? (
              <span class="select-description">{local.description}</span>
            ) : null}
          </div>
        )}
      </div>
    </div>
  )
}
