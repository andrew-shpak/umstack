import type { Ref, RefObject } from 'react'

/**
 * Builds a ref callback that keeps a component's internal ref and the consumer's `ref` prop in sync.
 *
 * The returned callback always returns a cleanup, so React 19 calls it on detach instead of
 * invoking the callback with `null`. That cleanup clears the internal ref, then runs the
 * consumer's own cleanup when its callback ref returned one, or otherwise calls it with `null`
 * (or clears an object ref), matching what consumers received before.
 */
export function mergeRefs<T extends U, U>(internal: RefObject<T | null>, ref: Ref<U> | undefined) {
  return (node: T | null) => {
    internal.current = node
    let detach: (() => void) | undefined
    if (typeof ref === 'function') {
      const cleanup = ref(node)
      detach = typeof cleanup === 'function' ? cleanup : () => { ref(null) }
    } else if (ref) {
      ref.current = node
      detach = () => { ref.current = null }
    }
    return () => {
      internal.current = null
      detach?.()
    }
  }
}
