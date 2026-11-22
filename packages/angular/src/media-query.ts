import { afterNextRender, DestroyRef, inject, signal } from '@angular/core'
import type { Signal } from '@angular/core'
import { createMediaQuery, reducedMotionQuery } from '@umstack/core'

/** Call in a component injection context, such as a field initializer. */
export function injectMediaQuery(query: string, fallback = false): Signal<boolean> {
  const destroyRef = inject(DestroyRef)
  const matches = signal(fallback)
  afterNextRender(() => {
    destroyRef.onDestroy(createMediaQuery(query, fallback).subscribe(matches.set))
  })
  return matches.asReadonly()
}

export function injectReducedMotion(): Signal<boolean> {
  return injectMediaQuery(reducedMotionQuery, true)
}
