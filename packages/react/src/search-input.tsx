import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { cls, SearchInputController } from '@umstack/core'
import type { SearchInputConfiguration } from '@umstack/core'
import '@umstack/core/css/input'
import '@umstack/core/css/search-input'
export interface SearchInputProps extends SearchInputConfiguration {
  className?: string
}

export function SearchInput(p: SearchInputProps) {
  const generated = useId()
  const input = useRef<HTMLInputElement>(null)
  const current = useRef(p)
  current.current = p
  const controller = useRef<SearchInputController | undefined>(undefined)
  const [value, setValue] = useState(p.value ?? p.defaultValue ?? '')
  useLayoutEffect(() => {
    const c = new SearchInputController(
      input.current!,
      () => current.current,
      () => setValue(c.value),
    )
    controller.current = c
    setValue(c.value)
    return () => {
      c.dispose()
      controller.current = undefined
    }
  }, [])
  useLayoutEffect(() => {
    controller.current?.sync()
    setValue(controller.current?.value ?? '')
  })
  const clear = () => controller.current?.clear()
  const id = p.id ?? generated
  return (
    <div
      className={cls('input-wrapper search-input-wrapper', p.className)}
      data-variant={p.variant ?? 'bordered'}
      data-color={p.color ?? 'default'}
      data-size={p.size ?? 'md'}
      data-radius={p.radius}
      data-label-placement={p.labelPlacement ?? 'outside'}
      data-disabled={p.disabled ? 'true' : undefined}
      data-required={p.required ? 'true' : undefined}
      data-invalid={p.errorMessage ? 'true' : undefined}
      data-filled={value ? 'true' : undefined}
      data-disable-animation={p.disableAnimation ? 'true' : undefined}
    >
      {p.label && p.labelPlacement !== 'inside' && (
        <label className="input-label" htmlFor={id}>
          {p.label}
        </label>
      )}
      <div className="input-field-wrapper">
        {p.label && p.labelPlacement === 'inside' && (
          <label className="input-label" htmlFor={id}>
            {p.label}
          </label>
        )}
        <div className="input-inner-wrapper">
          <svg
            className="search-input-icon"
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <circle cx="10.5" cy="10.5" r="7.5" />
            <path d="m16 16 5 5" />
          </svg>
          <input
            ref={input}
            className="input search-input"
            type="search"
            id={id}
            name={p.name}
            form={p.form}
            placeholder={p.placeholder ?? 'Search…'}
            autoComplete={p.autoComplete ?? 'off'}
            aria-label={
              p.ariaLabel ??
              (p.label || p.ariaLabelledby ? undefined : 'Search')
            }
            aria-labelledby={p.ariaLabelledby}
            aria-describedby={
              p.description || p.errorMessage ? `${id}-helper` : undefined
            }
            aria-invalid={p.errorMessage ? true : undefined}
            disabled={p.disabled}
            readOnly={p.readOnly}
            required={p.required}
            minLength={p.minLength}
            maxLength={p.maxLength}
          />
          {p.clearable !== false && !p.disabled && !p.readOnly && (
            <button
              className="search-input-clear"
              type="button"
              aria-label={
                p.clearLabel ?? `Clear ${p.label ?? p.ariaLabel ?? 'search'}`
              }
              disabled={!value}
              tabIndex={value ? 0 : -1}
              onClick={clear}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M6 6l12 12M6 18 18 6" />
              </svg>
            </button>
          )}
        </div>
      </div>
      {(p.description || p.errorMessage) && (
        <div className="input-helper" id={`${id}-helper`}>
          <span
            className={p.errorMessage ? 'input-error' : 'input-description'}
          >
            {p.errorMessage || p.description}
          </span>
        </div>
      )}
    </div>
  )
}
