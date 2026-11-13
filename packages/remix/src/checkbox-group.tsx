import { ref } from '@remix-run/component'
import type { Handle, RemixNode } from '@remix-run/component'
import { CheckboxGroupState, cls } from '@umstack/core'
import type { CheckboxGroupOptions, Orientation, Radius, SemanticColor, Size } from '@umstack/core'
import '@umstack/core/css/checkbox-group'

export interface CheckboxGroupProps extends CheckboxGroupOptions {
  name?: string
  label?: string
  'aria-label'?: string
  description?: string
  orientation?: Orientation
  color?: SemanticColor
  size?: Size
  radius?: Radius
  lineThrough?: boolean
  disableAnimation?: boolean
  class?: string
  children?: RemixNode
  onValueChange?: (value: string[]) => void
}

class CheckboxGroupContext extends EventTarget {
  state = new CheckboxGroupState()
  props: CheckboxGroupProps = {}
  helperId: string | undefined
  select: (value: string, checked: boolean) => void = () => {}
  reportInvalid: () => void = () => {}
}

export function CheckboxGroup(handle: Handle<CheckboxGroupProps & { setup?: CheckboxGroupProps }, CheckboxGroupContext>) {
  const props = handle.props.setup ?? {}

  const context = new CheckboxGroupContext()
  let form: HTMLFormElement | null = null
  let formObserver: MutationObserver | undefined
  handle.context.set(context)
  context.select = (value, checked) => {
    const next = context.state.select(value, checked)
    if (!next) return
    context.props.onValueChange?.(next)
    handle.update()
  }
  context.reportInvalid = () => { context.state.reportInvalid(); handle.update() }

  return () => {
    const current = { ...props, ...handle.props }
    const validationBehavior = current.validationBehavior ?? (form?.noValidate ? 'aria' : 'native')
    context.props = { ...current, validationBehavior }
    context.state.update(context.props)
    const { state } = context
    const helper = state.invalid ? state.error : current.description
    context.helperId = helper ? `${handle.id}-helper` : undefined
    // Notify after reconciliation so removed children cannot schedule stale renders.
    handle.queueTask(() => context.dispatchEvent(new Event('change')))

    return <fieldset class={cls('checkbox-group', current.class)} disabled={current.disabled}
      aria-label={current['aria-label']} aria-describedby={context.helperId} aria-invalid={state.invalid || undefined}
      data-orientation={current.orientation} data-required={current.required || undefined} data-invalid={state.invalid || undefined}
      mix={[ref((node: HTMLFieldSetElement, signal) => {
        const owner = node.closest('form')
        if (form === owner) return
        form = owner
        if (!form) return
        form.addEventListener('reset', event => {
          queueMicrotask(() => {
            if (signal.aborted || event.defaultPrevented) return
            state.reset()
            handle.update()
          })
        }, { signal })
        formObserver?.disconnect()
        formObserver = new MutationObserver(() => handle.update())
        formObserver.observe(form, { attributes: true, attributeFilter: ['novalidate'] })
        signal.addEventListener('abort', () => { formObserver?.disconnect(); form = null }, { once: true })
        if (current.validationBehavior === undefined && form.noValidate) handle.update()
      })]}>
      {current.label && <legend class="checkbox-group-label">{current.label}</legend>}
      <div class="checkbox-group-options">{current.children}</div>
      {helper && <div id={context.helperId} class="checkbox-group-helper">{helper}</div>}
    </fieldset>
  }
}
