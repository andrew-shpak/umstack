import {
  createUniqueId,
  createSignal,
  createEffect,
  onSettled,
  untrack,
} from 'solid-js'
import { cls, SearchInputController } from '@umstack/core'
import type { SearchInputConfiguration } from '@umstack/core'
import '@umstack/core/css/input'
import '@umstack/core/css/search-input'
export interface SearchInputProps extends SearchInputConfiguration {
  class?: string
}

export function SearchInput(p: SearchInputProps) {
  const generated = createUniqueId()
  let input!: HTMLInputElement
  let controller: SearchInputController | undefined
  const [value, setValue] = createSignal(untrack(() => p.value ?? p.defaultValue ?? ''))
  onSettled(() => untrack(() => {
    const c = new SearchInputController(
      input,
      () => p,
      () => setValue(c.value),
    )
    controller = c
    setValue(c.value)
    return () => c.dispose()
  }))
  createEffect(
    () => [p.value, p.defaultValue, p.disabled, p.readOnly, p.debounceMs, p.form],
    () => untrack(() => {
      if (!controller) return
      controller.sync()
      setValue(controller.value)
    }),
  )
  const clear = () => controller?.clear()
  const id = () => p.id ?? generated
  return (
    <div
      class={cls('input-wrapper search-input-wrapper', p.class)}
      data-variant={p.variant ?? 'bordered'}
      data-color={p.color ?? 'default'}
      data-size={p.size ?? 'md'}
      data-radius={p.radius}
      data-label-placement={p.labelPlacement ?? 'outside'}
      data-disabled={p.disabled ? 'true' : undefined}
      data-required={p.required ? 'true' : undefined}
      data-invalid={p.errorMessage ? 'true' : undefined}
      data-filled={value() ? 'true' : undefined}
      data-disable-animation={p.disableAnimation ? 'true' : undefined}
    >
      {p.label && p.labelPlacement !== 'inside' && (
        <label class="input-label" for={id()}>
          {p.label}
        </label>
      )}
      <div class="input-field-wrapper">
        {p.label && p.labelPlacement === 'inside' && (
          <label class="input-label" for={id()}>
            {p.label}
          </label>
        )}
        <div class="input-inner-wrapper">
          <svg
            class="search-input-icon"
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
          >
            <circle cx="10.5" cy="10.5" r="7.5" />
            <path d="m16 16 5 5" />
          </svg>
          <input
            ref={(node) => {
              input = node
            }}
            class="input search-input"
            type="search"
            id={id()}
            name={p.name}
            form={p.form}
            placeholder={p.placeholder ?? 'Search…'}
            autocomplete={p.autoComplete ?? 'off'}
            aria-label={
              p.ariaLabel ??
              (p.label || p.ariaLabelledby ? undefined : 'Search')
            }
            aria-labelledby={p.ariaLabelledby}
            aria-describedby={
              p.description || p.errorMessage ? `${id()}-helper` : undefined
            }
            aria-invalid={p.errorMessage ? 'true' : undefined}
            disabled={p.disabled}
            readonly={p.readOnly}
            required={p.required}
            minlength={p.minLength}
            maxlength={p.maxLength}
          />
          {p.clearable !== false && !p.disabled && !p.readOnly && (
            <button
              class="search-input-clear"
              type="button"
              aria-label={
                p.clearLabel ?? `Clear ${p.label ?? p.ariaLabel ?? 'search'}`
              }
              disabled={!value()}
              tabindex={value() ? 0 : -1}
              onClick={clear}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <path d="M6 6l12 12M6 18 18 6" />
              </svg>
            </button>
          )}
        </div>
      </div>
      {(p.description || p.errorMessage) && (
        <div class="input-helper" id={`${id()}-helper`}>
          <span class={p.errorMessage ? 'input-error' : 'input-description'}>
            {p.errorMessage || p.description}
          </span>
        </div>
      )}
    </div>
  )
}
