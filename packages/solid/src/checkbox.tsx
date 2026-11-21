import '@umstack/core/css/checkbox'
import type { SemanticColor, Size, Radius } from '@umstack/core'
import { children, createEffect, createMemo, createSignal, onSettled, Show, omit, untrack, useContext } from 'solid-js'
import type { JSX } from '@solidjs/web'
import { CheckboxGroupContext } from './checkbox-group-context.js'
import { callHandler } from './events.js'
import { observeFormReset } from './form-reset.js'

export interface CheckboxProps extends Omit<JSX.InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'color' | 'value' | 'children' | 'onChange' | 'onClick' | 'onInvalid'> {
  color?: SemanticColor
  size?: Size
  radius?: Radius
  lineThrough?: boolean
  disableAnimation?: boolean
  value?: string
  defaultChecked?: boolean
  indeterminate?: boolean
  readOnly?: boolean
  onChange?: JSX.EventHandlerUnion<HTMLInputElement, Event>
  onClick?: JSX.EventHandlerUnion<HTMLInputElement, MouseEvent>
  onInvalid?: JSX.EventHandlerUnion<HTMLInputElement, Event>
  onValueChange?: (checked: boolean) => void
  icon?: JSX.Element
  children?: JSX.Element
}

export function Checkbox(props: CheckboxProps) {
  const rest = omit(props, 'color', 'size', 'radius', 'lineThrough', 'disableAnimation', 'name', 'value', 'checked', 'defaultChecked',
    'indeterminate', 'disabled', 'readOnly', 'readonly', 'required', 'class', 'ref', 'onChange', 'onClick', 'onInvalid', 'onValueChange', 'icon', 'children', 'aria-describedby')
  const initial = untrack(() => props.defaultChecked ?? false)
  const [value, setValue] = createSignal(initial)
  const group = useContext(CheckboxGroupContext)
  const content = children(() => props.children)
  const snapshot = () => group?.snapshot
  const options = () => snapshot()?.options
  const disabled = createMemo(() => Boolean(props.disabled || options()?.disabled))
  const readOnly = createMemo(() => Boolean(props.readOnly || props.readonly || options()?.readOnly))
  const checked = createMemo(() => snapshot() ? snapshot()!.value.includes(props.value ?? 'on') : props.checked ?? value())
  const required = createMemo(() => !readOnly() && Boolean(props.required || options()?.required
    && options()?.validationBehavior === 'native' && !snapshot()?.value.length))
  let input: HTMLInputElement | undefined
  function sync(accepted = checked()) {
    if (!input) return
    input.defaultChecked = snapshot() ? snapshot()!.defaultValue.includes(props.value ?? 'on') : initial
    input.checked = accepted
    input.indeterminate = Boolean(props.indeterminate)
    input.disabled = disabled()
    input.required = required()
    input.setCustomValidity(readOnly() ? '' : snapshot()?.nativeError ?? '')
  }
  createEffect(
    () => [snapshot(), props.value, props.indeterminate, checked(), disabled(), required(), readOnly()],
    () => untrack(() => sync()),
  )
  onSettled(() => {
    if (group) return untrack(() => group.register(sync))
    const form = input?.form
    if (!form) return
    return observeFormReset(form, () => {
      setValue(initial)
      sync(props.checked ?? initial)
    })
  })
  const change: JSX.EventHandler<HTMLInputElement, Event> = event => {
    if (disabled() || readOnly()) { sync(); return }
    const next = event.currentTarget.checked
    callHandler(props.onChange, event)
    if (group) {
      group.select(event.currentTarget.value, next)
      sync()
    } else if (props.checked === undefined) {
      setValue(next)
      sync(next)
    } else sync()
    props.onValueChange?.(next)
  }
  return <label class={['checkbox', props.class]} data-color={props.color ?? options()?.color} data-size={props.size ?? options()?.size}
    data-radius={props.radius ?? options()?.radius} data-line-through={(props.lineThrough ?? options()?.lineThrough) || undefined}
    data-disable-animation={(props.disableAnimation ?? options()?.disableAnimation) || undefined}>
    <span class="checkbox-icon-wrapper">
      <input {...rest} ref={node => { input = node; untrack(() => { if (typeof props.ref === 'function') props.ref(node) }) }} class="checkbox-input" type="checkbox"
        name={options()?.name ?? props.name} value={props.value ?? 'on'} disabled={disabled()} readonly={readOnly()} required={required()}
        aria-checked={props.indeterminate ? 'mixed' : undefined} aria-readonly={readOnly() ? 'true' : undefined}
        aria-required={options()?.required && options()?.validationBehavior === 'aria' ? 'true' : undefined} aria-invalid={snapshot()?.invalid ? 'true' : undefined}
        aria-describedby={[props['aria-describedby'], snapshot()?.helperId].filter(Boolean).join(' ') || undefined}
        onClick={event => { callHandler(props.onClick, event); if (readOnly()) event.preventDefault() }}
        onInvalid={event => { group?.reportInvalid(); callHandler(props.onInvalid, event) }} onChange={change} />
      <span class="checkbox-icon" aria-hidden="true">{props.icon ?? <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="3"><polyline points="4 12 10 18 20 6" /></svg>}</span>
    </span>
    <Show when={content()}><span class="checkbox-label">{content()}</span></Show>
  </label>
}
