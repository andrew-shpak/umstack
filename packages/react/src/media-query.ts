import { useMemo, useSyncExternalStore } from 'react'
import { createMediaQuery, reducedMotionQuery } from '@umstack/core'

/** Track a media query with a stable fallback during server rendering and hydration. */
export function useMediaQuery(query: string, fallback = false): boolean {
  const store = useMemo(() => createMediaQuery(query, fallback), [query, fallback])
  return useSyncExternalStore(store.subscribe, store.getSnapshot, () => fallback)
}

export function useReducedMotion(): boolean {
  return useMediaQuery(reducedMotionQuery, true)
}
