import '@umstack/core/css/select'
import { cls, xIcon } from '@umstack/core'
import type { InputVariant, SemanticColor, Size, Radius, LabelPlacement, SelectOption } from '@umstack/core'
import { useState, useRef, useCallback, useEffect, useId, type Ref } from 'react'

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
  className?: string
  ref?: Ref<HTMLElement>
  onSelectionChange?: (value: string, label: string) => void
}

const CHEVRON_SVG = (
  <svg viewBox="0 0 16 16" fill="currentColor" width="1em" height="1em">
    <path d="M4.22 6.22a.75.75 0 0 1 1.06 0L8 8.94l2.72-2.72a.75.75 0 1 1 1.06 1.06l-3.25 3.25a.75.75 0 0 1-1.06 0L4.22 7.28a.75.75 0 0 1 0-1.06Z" />
  </svg>
)

export function Select({
  variant,
  color,
  size,
  radius,
  labelPlacement = 'outside',
  name,
  label,
  placeholder,
  description,
  errorMessage,
  value: controlledValue,
  defaultValue,
  options = [],
  disabled,
  required,
  clearable,
  className,
  ref,
  onSelectionChange,
}: SelectProps) {
  const autoId = useId()
  const listboxId = `select-listbox-${autoId}`
  const anchorName = `--select-anchor-${autoId}`
  const wrapperRef = useRef<HTMLDivElement>(null)
  const fieldRef = useRef<HTMLDivElement>(null)
  const listboxRef = useRef<HTMLDivElement>(null)

  const isControlled = controlledValue !== undefined
  const [internalValue, setInternalValue] = useState(defaultValue ?? '')
  const resolvedValue = isControlled ? controlledValue : internalValue

  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)

  const selectedOption = options.find((o) => o.value === resolvedValue)
  const resolvedLabel = selectedOption?.label ?? ''
  const isInvalid = errorMessage != null && errorMessage !== ''
  const isInside = labelPlacement === 'inside'

  const open = useCallback(() => {
    if (isOpen) return
    setIsOpen(true)
    setActiveIndex(options.findIndex((o) => o.value === resolvedValue))
  }, [isOpen, options, resolvedValue])

  const close = useCallback(() => {
    if (!isOpen) return
    setIsOpen(false)
    setActiveIndex(-1)
  }, [isOpen])

  const selectOption = useCallback((index: number) => {
    const option = options[index]
    if (!option || option.disabled) return
    if (!isControlled) {
      setInternalValue(option.value)
    }
    onSelectionChange?.(option.value, option.label)
    setIsOpen(false)
    setActiveIndex(-1)
  }, [options, isControlled, onSelectionChange])

  const clearSelection = useCallback(() => {
    if (!isControlled) {
      setInternalValue('')
    }
    onSelectionChange?.('', '')
    setIsOpen(false)
    setActiveIndex(-1)
    fieldRef.current?.focus()
  }, [isControlled, onSelectionChange])

  // Sync popover state
  useEffect(() => {
    const el = listboxRef.current
    if (!el) return
    try {
      if (isOpen && !el.matches(':popover-open')) {
        el.showPopover()
      } else if (!isOpen && el.matches(':popover-open')) {
        el.hidePopover()
      }
    } catch {}
  }, [isOpen])

  // Close on outside focus
  useEffect(() => {
    const wrapper = wrapperRef.current
    if (!wrapper) return
    const handleFocusOut = () => {
      requestAnimationFrame(() => {
        if (wrapper && !wrapper.contains(document.activeElement)) {
          setIsOpen(false)
          setActiveIndex(-1)
        }
      })
    }
    wrapper.addEventListener('focusout', handleFocusOut)
    return () => wrapper.removeEventListener('focusout', handleFocusOut)
  }, [])

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (disabled) return
    switch (e.key) {
      case 'Enter':
      case ' ':
        e.preventDefault()
        if (isOpen && activeIndex >= 0) {
          selectOption(activeIndex)
        } else {
          if (isOpen) close()
          else open()
        }
        break
      case 'ArrowDown':
        e.preventDefault()
        if (!isOpen) { open(); return }
        for (let i = activeIndex + 1; i < options.length; i++) {
          if (!options[i].disabled) { setActiveIndex(i); return }
        }
        break
      case 'ArrowUp':
        e.preventDefault()
        if (!isOpen) { open(); return }
        for (let i = activeIndex - 1; i >= 0; i--) {
          if (!options[i].disabled) { setActiveIndex(i); return }
        }
        break
      case 'Escape':
        if (isOpen) { e.preventDefault(); close() }
        break
      case 'Home':
        if (isOpen) {
          e.preventDefault()
          for (let i = 0; i < options.length; i++) {
            if (!options[i].disabled) { setActiveIndex(i); return }
          }
        }
        break
      case 'End':
        if (isOpen) {
          e.preventDefault()
          for (let i = options.length - 1; i >= 0; i--) {
            if (!options[i].disabled) { setActiveIndex(i); return }
          }
        }
        break
    }
  }, [disabled, isOpen, activeIndex, options, open, close, selectOption])

  const labelEl = label ? <label className="select-label">{label}</label> : null

  return (
    <div
      ref={(node) => {
        (wrapperRef as React.MutableRefObject<HTMLDivElement | null>).current = node
        if (typeof ref === 'function') ref(node)
        else if (ref && typeof ref === 'object') (ref as React.MutableRefObject<HTMLElement | null>).current = node
      }}
      className={cls('select-wrapper', className)}
      data-variant={variant}
      data-color={color}
      data-size={size}
      data-radius={radius}
      data-label-placement={labelPlacement}
      data-disabled={disabled ? 'true' : undefined}
      data-required={required ? 'true' : undefined}
      data-invalid={isInvalid ? 'true' : undefined}
      data-has-value={resolvedValue ? 'true' : undefined}
    >
      {!isInside && labelEl}
      <div className="select-main-wrapper">
        <input type="hidden" name={name} value={resolvedValue} />
        <div
          ref={fieldRef}
          className="select-field-wrapper"
          style={{ anchorName } as React.CSSProperties}
          role="combobox"
          tabIndex={disabled ? -1 : 0}
          data-open={isOpen ? 'true' : undefined}
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          aria-controls={listboxId}
          aria-invalid={isInvalid || undefined}
          aria-disabled={disabled || undefined}
          onClick={() => {
            if (disabled) return
            if (isOpen) close()
            else open()
          }}
          onKeyDown={handleKeyDown}
        >
          {isInside && labelEl}
          <div className="select-control-row">
            <span className={resolvedLabel ? 'select-value' : 'select-value select-placeholder'}>
              {resolvedLabel || placeholder || ''}
            </span>
            {clearable && !disabled && (
              <span
                className="select-clear"
                onMouseDown={(e) => { e.preventDefault(); e.stopPropagation() }}
                onClick={(e) => { e.stopPropagation(); clearSelection() }}
              >
                <button
                  type="button"
                  className="select-clear-btn"
                  aria-label="Clear selection"
                  tabIndex={-1}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d={xIcon} />
                  </svg>
                </button>
              </span>
            )}
            <span className="select-icon" aria-hidden="true">
              {CHEVRON_SVG}
            </span>
          </div>
        </div>
        <div
          ref={listboxRef}
          id={listboxId}
          className="select-listbox"
          popover="manual"
          role="listbox"
          style={{ positionAnchor: anchorName } as React.CSSProperties}
        >
          {options.map((option, index) => (
            <div
              key={option.value}
              className="select-option"
              role="option"
              id={`${listboxId}-option-${index}`}
              data-value={option.value}
              data-disabled={option.disabled ? 'true' : undefined}
              data-selected={resolvedValue === option.value ? 'true' : undefined}
              data-active={activeIndex === index ? 'true' : undefined}
              aria-selected={resolvedValue === option.value || undefined}
              onMouseDown={(e) => {
                e.preventDefault()
                selectOption(index)
              }}
            >
              {option.label}
            </div>
          ))}
        </div>
        {(errorMessage || description) && (
          <div className="select-helper">
            {errorMessage ? (
              <span className="select-error">{errorMessage}</span>
            ) : description ? (
              <span className="select-description">{description}</span>
            ) : null}
          </div>
        )}
      </div>
    </div>
  )
}
