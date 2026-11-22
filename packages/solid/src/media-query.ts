import { createSignal, onSettled } from 'solid-js'
import { createMediaQuery, reducedMotionQuery } from '@umstack/core'

/** Track a media query for the lifetime of the current Solid owner. */
export function useMediaQuery(query: string, fallback = false): () => boolean {
  const [matches, setMatches] = createSignal(fallback)
  onSettled(() => createMediaQuery(query, fallback).subscribe(setMatches))
  return matches
}

export function useReducedMotion(): () => boolean {
  return useMediaQuery(reducedMotionQuery, true)
}
