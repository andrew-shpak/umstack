import type { Handle } from '@remix-run/component'
import { createMediaQuery, reducedMotionQuery } from '@umstack/core'

type MediaQueryHandle = Pick<Handle, 'queueTask' | 'signal' | 'update'>

/** Call during setup and read the returned accessor in the render closure. */
export function useMediaQuery(handle: MediaQueryHandle, query: string, fallback = false): () => boolean {
  let matches = fallback
  handle.queueTask(() => {
    const signal = handle.signal
    if (signal.aborted) return

    const stop = createMediaQuery(query, fallback).subscribe(value => {
      if (matches === value) return
      matches = value
      void handle.update()
    })
    signal.addEventListener('abort', stop, { once: true })
  })
  return () => matches
}

export function useReducedMotion(handle: MediaQueryHandle): () => boolean {
  return useMediaQuery(handle, reducedMotionQuery, true)
}
