import { onMounted, onUnmounted, readonly, ref } from 'vue'
import type { Ref } from 'vue'
import { createMediaQuery, reducedMotionQuery } from '@umstack/core'

/** Call in setup to observe the media query while the component is mounted. */
export function useMediaQuery(query: string, fallback = false): Readonly<Ref<boolean>> {
  const matches = ref(fallback)
  let stop: (() => void) | undefined
  onMounted(() => {
    stop = createMediaQuery(query, fallback).subscribe(value => { matches.value = value })
  })
  onUnmounted(() => stop?.())
  return readonly(matches)
}

export function useReducedMotion(): Readonly<Ref<boolean>> {
  return useMediaQuery(reducedMotionQuery, true)
}
