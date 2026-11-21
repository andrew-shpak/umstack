import { afterRenderEffect, DestroyRef, inject, untracked } from '@angular/core'
import type { ElementRef, ModelSignal, Signal } from '@angular/core'
import { DialogController } from '@umstack/core'
import type { DialogOptions } from '@umstack/core'

let nextDialogId = 0

export function bindDialog(
  element: Signal<ElementRef<HTMLDialogElement>>,
  open: ModelSignal<boolean>,
  options: () => Omit<DialogOptions, 'open' | 'onRequestClose'>,
) {
  const id = `um-ng-dialog-${++nextDialogId}`
  let controller: DialogController | undefined
  let events: AbortController | undefined
  inject(DestroyRef).onDestroy(() => events?.abort())

  afterRenderEffect({
    mixedReadWrite: () => {
      if (!controller) {
        controller = new DialogController(element().nativeElement, id)
        events = new AbortController()
        controller.connect(events.signal)
      }
      const dialogOptions = { ...options(), open: open(), onRequestClose: () => open.set(false) }
      const active = controller
      untracked(() => active.update(dialogOptions))
    },
  })
}
