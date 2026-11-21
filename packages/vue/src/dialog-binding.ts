import {
  nextTick,
  onBeforeUnmount,
  useId,
  useTemplateRef,
  watchPostEffect,
} from 'vue'
import type { Ref } from 'vue'
import { DialogController } from '@umstack/core'
import type { DialogOptions } from '@umstack/core'

export interface VueDialogProps {
  initialFocus?: string | (() => HTMLElement | null | undefined)
  restoreFocus?: boolean
  ariaLabel?: string
  ariaLabelledby?: string
  ariaDescribedby?: string
}

export function useDialogBinding(
  kind: 'modal' | 'drawer' | 'alert-dialog',
  open: Ref<boolean | undefined>,
  props: VueDialogProps,
  getDismissal: () => Pick<DialogOptions, 'dismissable' | 'keyboardDismissDisabled'>,
  onClose: (event: Event) => void,
) {
  const element = useTemplateRef<HTMLDialogElement>('dialogRef')
  const id = useId()
  let controller: DialogController | undefined
  let events: AbortController | undefined

  const sync = () => controller?.update({
    ...getDismissal(),
    open: !!open.value,
    headingSelector: kind === 'alert-dialog' ? '.alert-dialog-heading' : `.${kind}-header`,
    bodySelector: `.${kind}-body`,
    label: props.ariaLabel,
    labelledBy: props.ariaLabelledby,
    describedBy: props.ariaDescribedby,
    initialFocus: props.initialFocus,
    restoreFocus: props.restoreFocus,
    onRequestClose(reason) {
      open.value = false
      // A native close also delivers the component's close event. Let that
      // handler update the owner before the next model synchronization.
      if (reason === 'native') queueMicrotask(reconcile)
      else reconcile()
    },
  })

  function reconcile() {
    void nextTick(() => {
      if (open.value) sync()
    })
  }

  watchPostEffect(() => {
    if (!element.value) return
    if (!controller) {
      events = new AbortController()
      controller = new DialogController(element.value, `um-vue-dialog-${id}`)
      controller.connect(events.signal)
      element.value.addEventListener('close', onClose, { signal: events.signal })
    }
    sync()
  })

  onBeforeUnmount(() => {
    controller = undefined
    events?.abort()
  })
}
