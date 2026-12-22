import { afterRenderEffect, DestroyRef, effect, inject, signal, untracked } from '@angular/core'
import type { ElementRef, Signal } from '@angular/core'
import {
  Announcer,
  bindHotkey,
  CopyController,
  Debouncer,
  observeElementSize,
  observeInteractOutside,
} from '@umstack/core'
import type { AnnouncementPoliteness, CopyState, ElementSize } from '@umstack/core'

export { injectMediaQuery, injectReducedMotion } from './media-query.js'
export type { AnnouncementPoliteness, CopyState, ElementSize }

export type ReactiveInput<T> = T | (() => T)
export type ElementTarget = ElementRef<Element> | Element | null | undefined
export type InteractOutsideTarget = ReactiveInput<ElementTarget>
export type InteractOutsideTargets =
  | InteractOutsideTarget
  | readonly InteractOutsideTarget[]
  | (() => Iterable<ElementTarget>)

export interface InjectDisclosureOptions {
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

export interface DisclosureState {
  readonly isOpen: Signal<boolean>
  readonly open: () => void
  readonly close: () => void
  readonly toggle: () => void
  readonly setOpen: (open: boolean) => void
}

export interface InjectCopyOptions {
  resetDelay?: ReactiveInput<number>
  disabled?: ReactiveInput<boolean>
  onCopy?: (text: string) => void
  onCopyError?: (error: unknown, text: string) => void
}

export interface CopyHookState {
  readonly state: Signal<CopyState>
  readonly copy: () => void
}

export interface InjectHotkeyOptions {
  target?: ReactiveInput<EventTarget | ElementRef<EventTarget> | null | undefined>
  disabled?: ReactiveInput<boolean>
  preventDefault?: boolean
  allowInInput?: boolean
}

export interface InjectInteractOutsideOptions {
  disabled?: ReactiveInput<boolean>
}

export interface AnnouncerHandle {
  readonly announce: (message: string, politeness?: AnnouncementPoliteness) => void
}

function resolve<T>(value: ReactiveInput<T>): T {
  return typeof value === 'function' ? (value as () => T)() : value
}

function isElement(value: unknown): value is Element {
  return typeof Element !== 'undefined' && value instanceof Element
}

function unwrapElement(target: ElementTarget): Element | null {
  if (!target) return null
  if (typeof target === 'object' && 'nativeElement' in target) {
    const node = target.nativeElement
    return isElement(node) ? node : null
  }
  return isElement(target) ? target : null
}

function collectElements(targets: InteractOutsideTargets): Element[] {
  const result: Element[] = []
  const push = (target: ElementTarget) => {
    const element = unwrapElement(target)
    if (element) result.push(element)
  }
  if (Array.isArray(targets)) {
    for (const target of targets) push(resolve(target))
    return result
  }
  if (typeof targets === 'function') {
    const resolved = (targets as () => ElementTarget | Iterable<ElementTarget>)()
    if (!resolved) return result
    if (typeof resolved === 'object' && Symbol.iterator in resolved) {
      for (const item of resolved) push(item)
      return result
    }
    push(resolved as ElementTarget)
    return result
  }
  push(targets as ElementTarget)
  return result
}

/** Disclosure open/close state with a readonly signal. */
export function injectDisclosure(options: InjectDisclosureOptions = {}): DisclosureState {
  const state = signal(Boolean(options.defaultOpen))
  const setOpen = (next: boolean) => {
    if (untracked(state) === next) return
    state.set(next)
    options.onOpenChange?.(next)
  }
  return {
    isOpen: state.asReadonly(),
    open: () => setOpen(true),
    close: () => setOpen(false),
    toggle: () => setOpen(!untracked(state)),
    setOpen,
  }
}

/** Call in an injection context. Copies text with automatic status reset and cleanup. */
export function injectCopy(text: ReactiveInput<string>, options: InjectCopyOptions = {}): CopyHookState {
  const destroyRef = inject(DestroyRef)
  const state = signal<CopyState>('idle')
  const controller = new CopyController({
    text: () => resolve(text),
    disabled: () => Boolean(resolve(options.disabled ?? false)),
    resetDelay: () => resolve(options.resetDelay ?? 2000),
    onStateChange: (next) => state.set(next),
    onCopy: (copied) => options.onCopy?.(copied),
    onCopyError: (error, attempted) => options.onCopyError?.(error, attempted),
  })
  effect(() => {
    resolve(text)
    resolve(options.disabled ?? false)
    untracked(() => controller.sync())
  })
  destroyRef.onDestroy(() => controller.dispose())
  return {
    state: state.asReadonly(),
    copy: () => controller.copy(),
  }
}

/** Call in an injection context. Emits the latest value after a pause of `delay` ms. */
export function injectDebouncedValue<T>(
  value: ReactiveInput<T>,
  delay: ReactiveInput<number> = 300,
): Signal<T> {
  const destroyRef = inject(DestroyRef)
  const debounced = signal<T>(resolve(value))
  let initialized = false
  const debouncer = new Debouncer<T>(() => resolve(delay), (next) => debounced.set(next))
  effect(() => {
    const next = resolve(value)
    resolve(delay)
    if (!initialized) {
      initialized = true
      if (!Object.is(next, untracked(debounced))) debounced.set(next)
      return
    }
    debouncer.push(next)
  })
  destroyRef.onDestroy(() => debouncer.cancel())
  return debounced.asReadonly()
}

/** Call in an injection context. Binds a keyboard shortcut after render and removes it on destroy. */
export function injectHotkey(
  hotkey: ReactiveInput<string>,
  listener: (event: KeyboardEvent) => void,
  options: InjectHotkeyOptions = {},
): void {
  afterRenderEffect((onCleanup) => {
    const currentHotkey = resolve(hotkey)
    const rawTarget = options.target !== undefined ? resolve(options.target) : undefined
    const target =
      rawTarget && typeof rawTarget === 'object' && 'nativeElement' in rawTarget
        ? rawTarget.nativeElement
        : rawTarget
    if (options.target !== undefined && !target) return
    const cleanup = bindHotkey(currentHotkey, listener, {
      target: target ?? undefined,
      disabled: () => Boolean(resolve(options.disabled ?? false)),
      preventDefault: options.preventDefault,
      allowInInput: options.allowInInput,
    })
    onCleanup(cleanup)
  })
}

/** Call in an injection context. Fires on a completed pointer press outside every given element. */
export function injectInteractOutside(
  targets: InteractOutsideTargets,
  listener: (event: PointerEvent) => void,
  options: InjectInteractOutsideOptions = {},
): void {
  afterRenderEffect((onCleanup) => {
    if (resolve(options.disabled ?? false)) return
    const cleanup = observeInteractOutside(() => collectElements(targets), listener)
    onCleanup(cleanup)
  })
}

/** Call in an injection context. Tracks an element's border-box size after render. */
export function injectElementSize(target: ReactiveInput<ElementTarget>): Signal<ElementSize> {
  const size = signal<ElementSize>({ width: 0, height: 0 })
  afterRenderEffect((onCleanup) => {
    const element = unwrapElement(resolve(target))
    if (!element) {
      const current = untracked(size)
      if (current.width !== 0 || current.height !== 0) size.set({ width: 0, height: 0 })
      return
    }
    const cleanup = observeElementSize(element, (next) => size.set(next))
    onCleanup(cleanup)
  })
  return size.asReadonly()
}

/** Call in an injection context. Announces status updates to assistive technologies and cleans up on destroy. */
export function injectAnnouncer(): AnnouncerHandle {
  const destroyRef = inject(DestroyRef)
  const announcer = new Announcer()
  destroyRef.onDestroy(() => announcer.dispose())
  return {
    announce: (message: string, politeness?: AnnouncementPoliteness) => announcer.announce(message, politeness),
  }
}
