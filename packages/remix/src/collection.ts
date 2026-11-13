import { createMixin, on, ref } from '@remix-run/component'
import type { Handle } from '@remix-run/component'
import { CollectionController } from '@umstack/core'
import type { CollectionOptions } from '@umstack/core'

/** Controller events are browser-only; keep the listener bound to the current callback. */
export const collectionAction = createMixin<HTMLElement, [callback: ((key: string) => void) | undefined]>((handle) => {
  let callback: ((key: string) => void) | undefined
  handle.addEventListener('insert', ({ node }) => {
    node.addEventListener('collectionaction', event => {
      callback?.((event as CustomEvent<{ key: string }>).detail.key)
    }, { signal: handle.signal })
  })
  return (next) => { callback = next }
}, { ssr: false })

export function createCollectionBinding(handle: Pick<Handle, 'id' | 'update' | 'queueTask' | 'signal'>, kind: 'listbox' | 'menu', options: () => CollectionOptions) {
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
