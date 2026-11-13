import { on, ref } from '@remix-run/component'
import type { Handle, MixValue, RemixNode } from '@remix-run/component'
import { cls, DateFieldState, dateSegmentKey, parseDateValue, xIcon } from '@umstack/core'
import type { DateFieldOptions, DateSegmentType, InputVariant, SemanticColor, Size, Radius, LabelPlacement, ValidationBehavior } from '@umstack/core'
import '@umstack/core/css/date-input'

export interface DateInputSetup {
  variant?: InputVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  labelPlacement?: LabelPlacement
  clearable?: boolean
  fullWidth?: boolean
}
export interface DateInputProps extends DateFieldOptions {
  name?: string
  label?: string
  'aria-label'?: string
  description?: string
  errorMessage?: string
  placeholder?: string
  validationBehavior?: ValidationBehavior
  onValueChange?: (value: string) => void
  startContent?: RemixNode
  endContent?: RemixNode
  class?: string
  mix?: MixValue<HTMLDivElement>
}

export function DateInput(handle: Handle<DateInputProps & { setup?: DateInputSetup }>) {
  const setup = handle.props.setup ?? {}

  let props: DateInputProps = {}
  let state: DateFieldState | undefined
  let root: HTMLDivElement | undefined
  let proxy: HTMLInputElement | undefined
  let form: HTMLFormElement | null = null
  let showValidation = false
  let editing: { type: string; text: string } | undefined
  const id = `${handle.id}-date-input`
  const update = (value?: string) => { if (value !== undefined) props.onValueChange?.(value); void handle.update() }
  const focus = () => root?.querySelector<HTMLInputElement>('[data-segment]')?.focus()
  const move = (input: HTMLInputElement, direction: number) => handle.queueTask(() => {
    const fields = [...root!.querySelectorAll<HTMLInputElement>('[data-segment]')]
    fields[fields.indexOf(input) + direction]?.focus()
  })
  const bind = ref((node: HTMLDivElement, signal) => {
    root = node
    form = node.closest('form')
    form?.addEventListener('reset', event => setTimeout(() => {
      if (event.defaultPrevented || signal.aborted) return
      editing = undefined
      state!.reset()
      showValidation = false
      update()
    }, 0), { signal })
    signal.addEventListener('abort', () => { root = undefined; form = null }, { once: true })
    if (props.validationBehavior === undefined && form?.noValidate) update()
  })
  const proxyRef = ref((node: HTMLInputElement, signal) => {
    proxy = node
    signal.addEventListener('abort', () => { proxy = undefined }, { once: true })
  })

  return () => {
    const next = handle.props

    props = next
    if (!state) state = new DateFieldState(props)
    else state.sync(props)
    const { variant, color, size, radius, clearable, fullWidth = true, labelPlacement = 'outside' } = setup
    const name = props['aria-label'] || props.label || 'Date'
    const behavior = props.validationBehavior ?? (form?.noValidate ? 'aria' : 'native')
    const validation = props.errorMessage || state.validationMessage
    const error = props.errorMessage || (showValidation || behavior === 'aria' ? validation : '')
    const description = props.description ?? (state.empty ? props.placeholder : undefined)
    const described = [description && `${id}-description`, error && `${id}-error`].filter(Boolean).join(' ') || undefined
    const segments = state.segments
    const first = segments.find(segment => segment.editable)?.type
    handle.queueTask(() => proxy?.setCustomValidity(behavior === 'native' ? validation : ''))
    const label = props.label && <label class="date-picker-label" id={`${id}-label`} for={`${id}-${first}`}>{props.label}</label>
    return (
      <div class={cls('date-input date-picker-wrapper', props.class)} data-variant={variant} data-color={color} data-size={size} data-radius={radius}
        data-label-placement={labelPlacement} data-full-width={fullWidth ? 'true' : undefined} data-has-value={!state.empty ? 'true' : undefined}
        data-disabled={props.disabled ? 'true' : undefined} data-required={props.required ? 'true' : undefined} data-invalid={error ? 'true' : undefined}
        mix={[bind, on('focusout', event => {
          if (event.relatedTarget instanceof Node && root?.contains(event.relatedTarget)) return
          queueMicrotask(() => {
            if (root && !root.contains(document.activeElement)) { showValidation = true; update() }
          })
        }), ...(Array.isArray(props.mix) ? props.mix : props.mix ? [props.mix] : [])]}>
        {labelPlacement !== 'inside' && label}
        <div class="date-picker-field-wrapper">
          {labelPlacement === 'inside' && label}
          <div class="date-picker-field">
            <span class="date-input-start">{props.startContent}</span>
            <div class="date-input-segments" role="group" aria-label={name}>
              {segments.map((segment, index) => segment.editable ? (
                <input key={segment.type} type="text" id={`${id}-${segment.type}`} class="date-input-segment" data-segment={segment.type}
                  role="spinbutton" inputMode={segment.type === 'dayPeriod' ? 'text' : 'numeric'} autoComplete="off"
                  value={editing?.type === segment.type ? editing.text : segment.text} placeholder={segment.placeholder}
                  size={Math.max(segment.placeholder?.length ?? 2, segment.text.length)} maxLength={segment.type === 'dayPeriod' ? 16 : String(segment.max).length}
                  disabled={props.disabled} readOnly={props.readOnly} aria-label={`${name} ${segment.label}`} aria-describedby={described}
                  aria-invalid={!!error} aria-valuemin={segment.min} aria-valuemax={segment.max} aria-valuenow={segment.value} aria-valuetext={segment.valueText || 'Empty'}
                  mix={[on('focus', event => event.currentTarget.select()), on('blur', () => { editing = undefined; update() }),
                    on('input', event => {
                      editing = { type: segment.type, text: event.currentTarget.value }
                      showValidation = true
                      const result = state!.input(segment.type as DateSegmentType, editing.text)
                      update(result.value)
                      if (result.advance) move(event.currentTarget, 1)
                    }), on('keydown', event => {
                      if (event.altKey || event.ctrlKey || event.metaKey) return
                      const result = dateSegmentKey(state!, segment.type as DateSegmentType, event.key, getComputedStyle(event.currentTarget).direction === 'rtl')
                      if (!result.handled) return
                      event.preventDefault()
                      editing = undefined
                      showValidation = true
                      update(result.value)
                      if (result.move) move(event.currentTarget, result.move)
                      else handle.queueTask(() => (document.activeElement as HTMLInputElement)?.select?.())
                    }), on('paste', event => {
                      const value = event.clipboardData?.getData('text').trim()
                      if (!value || !parseDateValue(value) || props.disabled || props.readOnly) return
                      event.preventDefault()
                      editing = undefined
                      update(state!.setValue(value))
                    })]} />
              ) : <span key={`${segment.type}-${index}`} aria-hidden="true">{segment.text}</span>)}
            </div>
            {clearable && !state.empty && <button type="button" class="date-picker-clear-btn" aria-label="Clear date" disabled={props.disabled || props.readOnly}
              mix={[on('click', () => { editing = undefined; showValidation = true; update(state!.clear()); handle.queueTask(focus) })]}>
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d={xIcon} /></svg>
            </button>}
            <span class="date-input-end">{props.endContent}</span>
          </div>
        </div>
        <input type="text" class="date-input-proxy" name={props.name} value={state.serializedValue} tabindex={-1} aria-hidden="true"
          disabled={props.disabled} readOnly={props.readOnly} required={behavior === 'native' && props.required}
          mix={[proxyRef, on('invalid', event => { event.preventDefault(); showValidation = true; update(); handle.queueTask(focus) })]} />
        {description && <p id={`${id}-description`} class="date-picker-description">{description}</p>}
        <p id={`${id}-error`} class="date-picker-error" aria-live="polite" hidden={!error}>{error}</p>
      </div>
    )
  }
}
