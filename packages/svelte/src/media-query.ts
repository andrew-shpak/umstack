import { onMount } from 'svelte'
import { readonly, writable } from 'svelte/store'
import type { Readable } from 'svelte/store'
import { createMediaQuery, reducedMotionQuery } from '@umstack/core'

/** Call during component initialization, then read the result as a Svelte store. */
export function useMediaQuery(query: string, fallback = false): Readable<boolean> {
  const matches = writable(fallback)
  onMount(() => createMediaQuery(query, fallback).subscribe(matches.set))
  return readonly(matches)
}

export function useReducedMotion(): Readable<boolean> {
  return useMediaQuery(reducedMotionQuery, true)
}
