import { createEffect, createMemo, createSignal, createUniqueId, flush, For, omit, onCleanup, onSettled, Show, untrack } from 'solid-js'
import type { JSX } from '@solidjs/web'
import { DateFieldState, dateSegmentKey, mergeAriaIds, parseDateValue, xIcon } from '@umstack/core'
import type {
  DateFieldOptions,
  DateSegment,
  DateSegmentType,
  InputVariant,
  LabelPlacement,
  Radius,
  SemanticColor,
  Size,
  ValidationBehavior,
} from '@umstack/core'
import { callHandler } from './events.js'
import { observeFormReset } from './form-reset.js'
import '@umstack/core/css/date-input'

export interface DateInputProps extends DateFieldOptions, Omit<JSX.HTMLAttributes<HTMLDivElement>, 'color' | 'children' | 'onFocusOut'> {
  variant?: InputVariant
  color?: SemanticColor
  size?: Size
  radius?: Radius
  labelPlacement?: LabelPlacement
  clearable?: boolean
  fullWidth?: boolean
  name?: string
  label?: string
  description?: string
  errorMessage?: string
  placeholder?: string
  validationBehavior?: ValidationBehavior
  onValueChange?: (value: string) => void
  onFocusOut?: JSX.EventHandlerUnion<HTMLDivElement, FocusEvent>
  startContent?: JSX.Element
  endContent?: JSX.Element
}

function readDateFieldOptions(props: DateInputProps): DateFieldOptions {
  return {
    value: props.value,
    defaultValue: props.defaultValue,
    placeholderValue: props.placeholderValue,
    locale: props.locale,
    calendar: props.calendar,
    granularity: props.granularity,
    hourCycle: props.hourCycle,
    timeZone: props.timeZone,
    hideTimeZone: props.hideTimeZone,
    min: props.min,
    max: props.max,
    unavailableDates: props.unavailableDates,
    isDateUnavailable: props.isDateUnavailable,
    disabled: props.disabled,
    readOnly: props.readOnly,
    required: props.required,
  }
}

export function DateInput(props: DateInputProps) {
  const rest = omit(
    props,
    'value', 'defaultValue', 'placeholderValue', 'locale', 'calendar', 'granularity',
    'hourCycle', 'timeZone', 'hideTimeZone', 'min', 'max', 'unavailableDates',
    'isDateUnavailable', 'disabled', 'readOnly', 'required',
    'variant', 'color', 'size', 'radius', 'labelPlacement', 'clearable', 'fullWidth',
    'name', 'label', 'description', 'errorMessage', 'placeholder', 'validationBehavior',
    'onValueChange', 'onFocusOut', 'startContent', 'endContent',
    'aria-label', 'aria-describedby', 'class', 'ref',
  )

  const id = `${createUniqueId().replace(/[^a-zA-Z0-9_-]/g, '-')}-date-input`
  const state = untrack(() => new DateFieldState(readDateFieldOptions(props)))
  const [version, setVersion] = createSignal(0)
  const [noValidate, setNoValidate] = createSignal(false)
  const [showValidation, setShowValidation] = createSignal(false)
  const [editing, setEditing] = createSignal<{ type: string; text: string } | undefined>(undefined)

  let root: HTMLDivElement | undefined
  let proxy: HTMLInputElement | undefined
  let disposed = false
  onCleanup(() => { disposed = true })

  const snapshot = createMemo(() => {
    version()
    state.sync(readDateFieldOptions(props))
    const segments = state.segments
    const segmentMap = new Map<string, DateSegment>()
    const segmentKeys: string[] = []
    let firstEditable: string | undefined
    for (let index = 0; index < segments.length; index++) {
      const segment = segments[index]!
      const key = segment.editable ? segment.type : `literal-${segment.type}-${index}`
      if (segment.editable && firstEditable === undefined) firstEditable = segment.type
      segmentMap.set(key, segment)
      segmentKeys.push(key)
    }
    const behavior = props.validationBehavior ?? (noValidate() ? 'aria' : 'native')
    const validation = props.errorMessage || state.validationMessage
    const error = props.errorMessage || (showValidation() || behavior === 'aria' ? validation : '')
    const description = props.description ?? (state.empty ? props.placeholder : undefined)
    const described = mergeAriaIds(
      typeof props['aria-describedby'] === 'string' ? props['aria-describedby'] : undefined,
      description ? `${id}-description` : undefined,
      error ? `${id}-error` : undefined,
    )
    return {
      segmentMap,
      segmentKeys,
      firstEditable,
      empty: state.empty,
      serializedValue: state.serializedValue,
      behavior,
      validation,
      error,
      description,
      described,
    }
  })

  const syncProxy = () => {
    if (!proxy) return
    const current = untrack(snapshot)
    if (proxy.value !== current.serializedValue) proxy.value = current.serializedValue
    proxy.required = current.behavior === 'native' && Boolean(props.required)
    proxy.disabled = Boolean(props.disabled)
    proxy.readOnly = Boolean(props.readOnly)
    proxy.setCustomValidity(current.behavior === 'native' ? current.validation : '')
  }

  createEffect(snapshot, () => untrack(syncProxy))

  const refresh = () => {
    setVersion(value => value + 1)
    flush()
    syncProxy()
  }

  const focusFirst = () => {
    if (disposed || !root?.isConnected) return
    root.querySelector<HTMLInputElement>('[data-segment]')?.focus()
  }

  const move = (input: HTMLInputElement, direction: number) => {
    queueMicrotask(() => {
      if (disposed || !root?.isConnected) return
      const fields = [...root.querySelectorAll<HTMLInputElement>('[data-segment]')]
      fields[fields.indexOf(input) + direction]?.focus()
    })
  }

  onSettled(() => {
    syncProxy()
    const form = root?.closest('form')
    if (!form) return
    const updateForm = () => setNoValidate(form.noValidate)
    const disconnectReset = observeFormReset(form, () => {
      setEditing(undefined)
      state.reset()
      setShowValidation(false)
      refresh()
    })
    updateForm()
    const observer = new MutationObserver(updateForm)
    observer.observe(form, { attributes: true, attributeFilter: ['novalidate'] })
    return () => {
      disconnectReset()
      observer.disconnect()
    }
  })

  const labelPlacement = () => props.labelPlacement ?? 'outside'
  const fullWidth = () => props.fullWidth ?? true
  const fieldName = () => props['aria-label'] || props.label || 'Date'

  const handleFocusOut: JSX.EventHandler<HTMLDivElement, FocusEvent> = event => {
    callHandler(props.onFocusOut, event)
    if (event.relatedTarget instanceof Node && root?.contains(event.relatedTarget)) return
    queueMicrotask(() => {
      if (!disposed && root && !root.contains(document.activeElement)) {
        setShowValidation(true)
        refresh()
      }
    })
  }

  const clear = () => {
    snapshot()
    setEditing(undefined)
    setShowValidation(true)
    const cleared = state.clear()
    refresh()
    if (cleared !== undefined) props.onValueChange?.(cleared)
    queueMicrotask(focusFirst)
  }

  const renderLabel = () => (
    <Show when={props.label}>
      <label class="date-picker-label" id={`${id}-label`} for={snapshot().firstEditable ? `${id}-${snapshot().firstEditable}` : undefined}>
        {props.label}
      </label>
    </Show>
  )

  return (
    <div
      {...rest}
      ref={node => {
        root = node
        untrack(() => { if (typeof props.ref === 'function') props.ref(node) })
      }}
      class={['date-input date-picker-wrapper', props.class]}
      data-variant={props.variant}
      data-color={props.color}
      data-size={props.size}
      data-radius={props.radius}
      data-label-placement={labelPlacement()}
      data-full-width={fullWidth() ? 'true' : undefined}
      data-has-value={!snapshot().empty ? 'true' : undefined}
      data-disabled={props.disabled ? 'true' : undefined}
      data-required={props.required ? 'true' : undefined}
      data-invalid={snapshot().error ? 'true' : undefined}
      onFocusOut={handleFocusOut}
    >
      <Show when={labelPlacement() !== 'inside'}>{renderLabel()}</Show>
      <div class="date-picker-field-wrapper">
        <Show when={labelPlacement() === 'inside'}>{renderLabel()}</Show>
        <div class="date-picker-field">
          <span class="date-input-start">{props.startContent}</span>
          <div class="date-input-segments" role="group" aria-label={fieldName()}>
            <For each={snapshot().segmentKeys}>{key => {
              const segment = createMemo<DateSegment>(prev => snapshot().segmentMap.get(key) ?? prev!)
              const isEditable = untrack(() => segment().editable)
              if (!isEditable) {
                return <span aria-hidden="true">{segment().text}</span>
              }
              const segType = key as DateSegmentType
              let segInput: HTMLInputElement | undefined
              const displayValue = () => editing()?.type === segType ? editing()!.text : segment().text
              createEffect(
                () => [version(), displayValue()] as const,
                ([, text]) => {
                  if (segInput && segInput.value !== text) segInput.value = text
                },
              )
              return (
                <input
                  ref={node => { segInput = node }}
                  type="text"
                  id={`${id}-${segType}`}
                  class="date-input-segment"
                  data-segment={segType}
                  role="spinbutton"
                  inputmode={segType === 'dayPeriod' ? 'text' : 'numeric'}
                  autocomplete="off"
                  placeholder={segment().placeholder}
                  size={Math.max(segment().placeholder?.length ?? 2, segment().text.length)}
                  maxlength={segType === 'dayPeriod' ? 16 : String(segment().max).length}
                  disabled={props.disabled}
                  readonly={props.readOnly}
                  aria-label={`${fieldName()} ${segment().label}`}
                  aria-describedby={snapshot().described}
                  aria-invalid={snapshot().error ? 'true' : undefined}
                  aria-valuemin={segment().min}
                  aria-valuemax={segment().max}
                  aria-valuenow={segment().value}
                  aria-valuetext={segment().valueText || 'Empty'}
                  onFocus={event => event.currentTarget.select()}
                  onBlur={() => {
                    if (untrack(editing)?.type === segType) {
                      setEditing(undefined)
                      refresh()
                    }
                  }}
                  onInput={event => {
                    const text = event.currentTarget.value
                    setEditing({ type: segType, text })
                    setShowValidation(true)
                    snapshot()
                    const result = state.input(segType, text)
                    refresh()
                    if (result.value !== undefined) props.onValueChange?.(result.value)
                    if (result.advance) move(event.currentTarget, 1)
                  }}
                  onKeyDown={event => {
                    if (event.altKey || event.ctrlKey || event.metaKey) return
                    snapshot()
                    const result = dateSegmentKey(state, segType, event.key, getComputedStyle(event.currentTarget).direction === 'rtl')
                    if (!result.handled) return
                    event.preventDefault()
                    setEditing(undefined)
                    setShowValidation(true)
                    refresh()
                    if (result.value !== undefined) props.onValueChange?.(result.value)
                    if (result.move) move(event.currentTarget, result.move)
                    else queueMicrotask(() => {
                      if (!disposed) (document.activeElement as HTMLInputElement | null)?.select?.()
                    })
                  }}
                  onPaste={event => {
                    const pasted = event.clipboardData?.getData('text').trim()
                    if (!pasted || !parseDateValue(pasted) || props.disabled || props.readOnly) return
                    event.preventDefault()
                    setEditing(undefined)
                    snapshot()
                    const committed = state.setValue(pasted)
                    refresh()
                    if (committed !== undefined) props.onValueChange?.(committed)
                  }}
                />
              )
            }}</For>
          </div>
          <Show when={props.clearable && !snapshot().empty}>
            <button
              type="button"
              class="date-picker-clear-btn"
              aria-label="Clear date"
              disabled={props.disabled || props.readOnly}
              onClick={clear}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d={xIcon} />
              </svg>
            </button>
          </Show>
          <span class="date-input-end">{props.endContent}</span>
        </div>
      </div>
      <input
        ref={node => { proxy = node }}
        type="text"
        class="date-input-proxy"
        name={props.name}
        tabindex={-1}
        aria-hidden="true"
        disabled={props.disabled}
        readonly={props.readOnly}
        required={snapshot().behavior === 'native' && props.required}
        onInvalid={event => {
          event.preventDefault()
          setShowValidation(true)
          refresh()
          queueMicrotask(focusFirst)
        }}
      />
      <Show when={snapshot().description}>
        <p id={`${id}-description`} class="date-picker-description">{snapshot().description}</p>
      </Show>
      <p id={`${id}-error`} class="date-picker-error" aria-live="polite" hidden={!snapshot().error}>
        {snapshot().error}
      </p>
    </div>
  )
}
