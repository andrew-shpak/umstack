import '@umstack/core/css/checkbox'
import { cls } from '@umstack/core'
import type { SemanticColor, Size, Radius } from '@umstack/core'
import { children, createEffect, createMemo, createSignal, onCleanup, onMount, Show, splitProps, untrack, useContext } from 'solid-js'
import type { JSX } from 'solid-js'
import { CheckboxGroupContext } from './checkbox-group-context.js'
import { callHandler } from './events.js'

export interface CheckboxProps extends Omit<JSX.InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'color' | 'value' | 'children' | 'onChange' | 'onClick' | 'onInvalid'> {
  color?: SemanticColor
  size?: Size
  radius?: Radius
  lineThrough?: boolean
  disableAnimation?: boolean
  value?: string
  defaultChecked?: boolean
  indeterminate?: boolean
  onChange?: JSX.EventHandlerUnion<HTMLInputElement, Event>
  onClick?: JSX.EventHandlerUnion<HTMLInputElement, MouseEvent>
  onInvalid?: JSX.EventHandlerUnion<HTMLInputElement, Event>
  onValueChange?: (checked: boolean) => void
  icon?: JSX.Element
  children?: JSX.Element
}

export function Checkbox(props: CheckboxProps) {
  const [local, rest] = splitProps(props, ['color', 'size', 'radius', 'lineThrough', 'disableAnimation', 'name', 'value', 'checked', 'defaultChecked',
    'indeterminate', 'disabled', 'readOnly', 'required', 'class', 'ref', 'onChange', 'onClick', 'onInvalid', 'onValueChange', 'icon', 'children', 'aria-describedby'])
  const initial = untrack(() => local.defaultChecked ?? false)
  const [value, setValue] = createSignal(initial)
  const group = useContext(CheckboxGroupContext)
  const content = children(() => local.children)
  const snapshot = () => group?.snapshot
  const options = () => snapshot()?.options
  const disabled = createMemo(() => Boolean(local.disabled || options()?.disabled))
  const readOnly = createMemo(() => Boolean(local.readOnly || options()?.readOnly))
  const checked = createMemo(() => snapshot() ? snapshot()!.value.includes(local.value ?? 'on') : local.checked ?? value())
  const required = createMemo(() => !readOnly() && Boolean(local.required || options()?.required
    && options()?.validationBehavior === 'native' && !snapshot()?.value.length))
  let input: HTMLInputElement | undefined
  function sync() {
    if (!input) return
    input.defaultChecked = snapshot() ? snapshot()!.defaultValue.includes(local.value ?? 'on') : initial
    input.checked = checked()
    input.indeterminate = Boolean(local.indeterminate)
    input.disabled = disabled()
    input.required = required()
    input.setCustomValidity(readOnly() ? '' : snapshot()?.nativeError ?? '')
  }
  createEffect(sync)
  onMount(() => {
    if (group) { onCleanup(group.register(sync)); return }
    const form = input?.form
    if (!form) return
    let active = true
    const reset = (event: Event) => queueMicrotask(() => {
      if (!active || event.defaultPrevented) return
      setValue(initial); sync()
    })
    form.addEventListener('reset', reset)
    onCleanup(() => { active = false; form.removeEventListener('reset', reset) })
  })
  const change: JSX.EventHandler<HTMLInputElement, Event> = event => {
    if (disabled() || readOnly()) { sync(); return }
    const next = event.currentTarget.checked
    callHandler(local.onChange, event)
    if (group) group.select(event.currentTarget.value, next)
    else if (local.checked === undefined) setValue(next)
    sync()
    local.onValueChange?.(next)
    sync()
  }
  return <label class={cls('checkbox', local.class)} data-color={local.color ?? options()?.color} data-size={local.size ?? options()?.size}
    data-radius={local.radius ?? options()?.radius} data-line-through={(local.lineThrough ?? options()?.lineThrough) || undefined}
    data-disable-animation={(local.disableAnimation ?? options()?.disableAnimation) || undefined}>
    <span class="checkbox-icon-wrapper">
      <input {...rest} ref={node => { input = node; if (typeof local.ref === 'function') local.ref(node) }} class="checkbox-input" type="checkbox"
        name={options()?.name ?? local.name} value={local.value ?? 'on'} checked={checked()} disabled={disabled()} readonly={readOnly()} required={required()}
        aria-checked={local.indeterminate ? 'mixed' : undefined} aria-readonly={readOnly() || undefined}
        aria-required={options()?.required && options()?.validationBehavior === 'aria' || undefined} aria-invalid={snapshot()?.invalid || undefined}
        aria-describedby={[local['aria-describedby'], snapshot()?.helperId].filter(Boolean).join(' ') || undefined}
        onClick={event => { callHandler(local.onClick, event); if (readOnly()) event.preventDefault() }}
        onInvalid={event => { group?.reportInvalid(); callHandler(local.onInvalid, event) }} onChange={change} />
      <span class="checkbox-icon" aria-hidden="true">{local.icon ?? <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="3"><polyline points="4 12 10 18 20 6" /></svg>}</span>
    </span>
    <Show when={content()}><span class="checkbox-label">{content()}</span></Show>
  </label>
}
