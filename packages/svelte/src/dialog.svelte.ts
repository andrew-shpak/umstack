import { DialogController, type DialogCloseDetails, type DialogOptions } from '@umstack/core'
import { getAbortSignal, untrack, type Snippet } from 'svelte'
import type { Attachment } from 'svelte/attachments'

export interface DialogProps {
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  open?: boolean
  initialFocus?: DialogOptions['initialFocus']
  restoreFocus?: boolean
  children?: Snippet
  onOpenChange?: (open: boolean, details: DialogCloseDetails) => void
}

export function attachDialog(
  id: string,
  kind: 'modal' | 'drawer' | 'alert-dialog',
  readOptions: () => DialogOptions,
): Attachment<HTMLDialogElement> {
  return dialog => {
    const controller = new DialogController(dialog, id)
    controller.connect(getAbortSignal())

    // Only options rerun. The attachment keeps the original dialog and controller.
    $effect(() => {
      const options = readOptions()
      untrack(() => controller.update({
        headingSelector: kind === 'alert-dialog' ? '.alert-dialog-heading' : `.${kind}-header`,
        bodySelector: `.${kind}-body`,
        ...options,
      }))
    })
  }
}
