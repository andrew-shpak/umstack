import { ref } from '@remix-run/component'
import type { Handle, MixValue, RemixNode } from '@remix-run/component'
import { DialogController } from '@umstack/core'
import type { DialogCloseDetails, DialogOptions } from '@umstack/core'
export type { DialogCloseDetails } from '@umstack/core'

export interface DialogProps {
  id?: string
  open?: boolean
  defaultOpen?: boolean
  initialFocus?: DialogOptions['initialFocus']
  restoreFocus?: boolean
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  onBeforeClose?: (details: DialogCloseDetails) => boolean | void
  onOpenChange?: (open: boolean, details: DialogCloseDetails) => void
  onClose?: (details: DialogCloseDetails) => void
  class?: string
  children?: RemixNode
  mix?: MixValue<HTMLDialogElement>
}

let nextDialog = 0
/** One stable binding; current props and controller options are committed after rendering. */
export function createDialogBinding(handle: Pick<Handle, 'id' | 'update' | 'queueTask' | 'signal'>, kind: 'modal' | 'drawer' | 'alert-dialog') {
  const id = `um-remix-dialog-${++nextDialog}`
  let current: DialogProps = {}
  let behavior: Pick<DialogOptions, 'dismissable' | 'keyboardDismissDisabled'> = {}
  let controller: DialogController | undefined
  let initialized = false
  let internalOpen = false
  const commit = () => controller?.update({
    ...behavior, open: current.open ?? internalOpen,
    label: current['aria-label'], labelledBy: current['aria-labelledby'], describedBy: current['aria-describedby'],
    headingSelector: kind === 'alert-dialog' ? '.alert-dialog-heading' : `.${kind}-header`, bodySelector: `.${kind}-body`,
    initialFocus: current.initialFocus, restoreFocus: current.restoreFocus,
    onRequestClose: (reason, returnValue) => {
      const details = { reason, returnValue }
      if (current.onBeforeClose?.(details) !== false) {
        if (current.open === undefined) internalOpen = false
        current.onOpenChange?.(false, details)
      }
      // A controlled owner can keep open=true, including after a native close.
      handle.update()
    },
    onClose: (reason, returnValue) => current.onClose?.({ reason, returnValue }),
  })
  const mix = ref((node: HTMLDialogElement, signal: AbortSignal) => {
    controller = new DialogController(node, id)
    controller.connect(signal)
    signal.addEventListener('abort', () => { controller = undefined }, { once: true })
    commit()
  })
  return {
    mix,
    update(props: DialogProps, options: typeof behavior) {
      current = props
      behavior = options
      if (!initialized) { internalOpen = props.defaultOpen ?? false; initialized = true }
      if (props.open !== undefined) internalOpen = props.open
      handle.queueTask(commit)
    },
  }
}
