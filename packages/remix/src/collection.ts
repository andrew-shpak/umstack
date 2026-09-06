import { on, ref } from '@remix-run/component'
import type { Handle } from '@remix-run/component'
import { CollectionController } from '@umstack/core'
import type { CollectionOptions } from '@umstack/core'

type ActionTarget = HTMLElement & { __eventMap?: { collectionaction: CustomEvent<{ key: string }> } }

export const collectionAction = (callback: ((key: string) => void) | undefined) =>
  on<ActionTarget>('collectionaction', event => callback?.(event.detail.key))

export function createCollectionBinding(handle: Handle, kind: 'listbox' | 'menu', options: () => CollectionOptions) {
  let controller: CollectionController | undefined
  const sync = () => controller?.update({
    ...options(),
    onSelectionChange: keys => {
      options().onSelectionChange?.(keys)
      if (!handle.signal.aborted) handle.update()
    },
  })
  return {
    sync,
    mix: [
      ref((node: HTMLElement, signal) => {
        controller = new CollectionController(node, kind)
        sync()
        const observer = new MutationObserver(sync)
        observer.observe(node, { childList: true, subtree: true, characterData: true, attributes: true,
          attributeFilter: ['data-key', 'data-item-disabled', 'data-selected-prop', 'data-text-value'] })
        signal.addEventListener('abort', () => { observer.disconnect(); controller = undefined }, { once: true })
      }),
      on<HTMLElement, 'click'>('click', event => controller?.click(event)),
      on<HTMLElement, 'keydown'>('keydown', event => controller?.keydown(event)),
      on<HTMLElement, 'focusin'>('focusin', event => controller?.focusIn(event)),
      on<HTMLElement, 'focusout'>('focusout', event => controller?.focusOut(event)),
    ],
  }
}
