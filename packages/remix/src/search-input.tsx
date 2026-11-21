import { on, ref } from '@remix-run/component'
import type { Handle } from '@remix-run/component'
import { cls, SearchInputController, xIcon } from '@umstack/core'
import type { InputVariant, LabelPlacement, Radius, SemanticColor, Size } from '@umstack/core'
import '@umstack/core/css/input'
import '@umstack/core/css/search-input'

export interface SearchInputSetup {
  variant?: InputVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  labelPlacement?: LabelPlacement
  clearable?: boolean
  disableAnimation?: boolean
}

export interface SearchInputProps {
  id?: string
  name?: string
  form?: string
  value?: string
  defaultValue?: string
  debounceMs?: number
  placeholder?: string
  label?: string
  'aria-label'?: string
  'aria-labelledby'?: string
  clearLabel?: string
  description?: string
  errorMessage?: string
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  minLength?: number
  maxLength?: number
  autoComplete?: string
  onValueChange?: (value: string) => void
  onSearch?: (value: string) => void
  onClear?: () => void
  class?: string
}

/** Search field with immediate value changes and a cancellable debounced search. */
export function SearchInput(handle: Handle<SearchInputProps & { setup?: SearchInputSetup }>) {
  const setup = handle.props.setup ?? {}

  const {
    variant = 'bordered', color = 'default', size = 'md', radius,
    labelPlacement = 'outside', clearable = true, disableAnimation = false,
  } = setup
  let initialized = false
  let draft = ''
  let props: SearchInputProps = {}
  let controller: SearchInputController | undefined
  const bind = ref((node: HTMLInputElement, signal: AbortSignal) => {
    const valueBeforeBinding = node.value
    const { selectionStart, selectionEnd, selectionDirection } = node
    const binding = new SearchInputController(node, () => props, () => {
      draft = binding.value
      void handle.update()
    })
    // Remix replays edits on this node after its mixins attach.
    if (node.value !== valueBeforeBinding) {
      node.value = valueBeforeBinding
      node.setSelectionRange(selectionStart, selectionEnd, selectionDirection ?? undefined)
    }
    controller = binding
    draft = binding.value
    signal.addEventListener('abort', () => { binding.dispose(); controller = undefined }, { once: true })
  })
  return () => {
    const next = handle.props

    if (!initialized) { draft = next.defaultValue ?? ''; initialized = true }
    props = next
    handle.queueTask(() => controller?.sync())
    const value = props.value ?? draft
    const inputId = props.id ?? `${handle.id}-search`
    const helperId = `${inputId}-helper`
    const isInside = labelPlacement === 'inside'
    const label = props.label ? <label class="input-label" for={inputId}>{props.label}</label> : null
    const invalid = Boolean(props.errorMessage)
    const canClear = clearable && !props.disabled && !props.readOnly

    return (
      <div class={cls('input-wrapper', 'search-input-wrapper', props.class)}
        data-variant={variant} data-color={color} data-size={size} data-radius={radius}
        data-label-placement={labelPlacement} data-disabled={props.disabled ? 'true' : undefined}
        data-required={props.required ? 'true' : undefined} data-invalid={invalid ? 'true' : undefined}
        data-filled={value ? 'true' : undefined} data-disable-animation={disableAnimation ? 'true' : undefined}>
        {!isInside && label}
        <div class="input-field-wrapper">
          {isInside && label}
          <div class="input-inner-wrapper">
            <svg class="search-input-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="10.5" cy="10.5" r="7.5" /><path d="m16 16 5 5" />
            </svg>
            <input class="input search-input" type="search" id={inputId} name={props.name} form={props.form}
              value={value} placeholder={props.placeholder ?? 'Search…'} autoComplete={props.autoComplete ?? 'off'}
              aria-label={props['aria-label'] ?? (props.label || props['aria-labelledby'] ? undefined : 'Search')}
              aria-labelledby={props['aria-labelledby']} aria-describedby={props.description || invalid ? helperId : undefined}
              aria-invalid={invalid ? true : undefined} disabled={props.disabled} readOnly={props.readOnly}
              required={props.required} minLength={props.minLength} maxLength={props.maxLength}
              mix={[bind]} />
            {canClear && (
              <button class="search-input-clear" type="button" aria-label={props.clearLabel ?? `Clear ${props.label ?? props['aria-label'] ?? 'search'}`}
                tabIndex={value ? 0 : -1} disabled={!value}
                mix={[on('click', () => {
                  controller?.clear()
                })]}>
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                  stroke-linecap="round" stroke-linejoin="round"><path d={xIcon} /></svg>
              </button>
            )}
          </div>
        </div>
        {(props.description || invalid) && <div class="input-helper" id={helperId}>
          {invalid ? <span class="input-error">{props.errorMessage}</span> : <span class="input-description">{props.description}</span>}
        </div>}
      </div>
    )
  }
}
