import { createEffect, createSignal, onCleanup, untrack } from 'solid-js'
import {
  Announcer,
  bindHotkey,
  CopyController,
  Debouncer,
  observeElementSize,
  observeInteractOutside,
} from '@umstack/core'
import type { AnnouncementPoliteness, CopyState, ElementSize } from '@umstack/core'

export { useMediaQuery, useReducedMotion } from './media-query.js'
export type { AnnouncementPoliteness, CopyState, ElementSize } from '@umstack/core'

export type MaybeAccessor<T> = T | (() => T)

function read<T>(value: MaybeAccessor<T>): T {
  return typeof value === 'function' ? (value as () => T)() : value
}

export interface UseDisclosureOptions {
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

export interface DisclosureState {
  isOpen: () => boolean
  open: () => void
  close: () => void
  toggle: () => void
  setOpen: (next: boolean) => void
}

export function useDisclosure(options: UseDisclosureOptions = {}): DisclosureState {
  const [isOpen, setIsOpen] = createSignal(Boolean(untrack(() => options.defaultOpen)))
  const setOpen = (next: boolean) => {
    const value = Boolean(next)
    if (untrack(isOpen) === value) return
    setIsOpen(value)
    options.onOpenChange?.(value)
  }
  return {
    isOpen,
    open: () => setOpen(true),
    close: () => setOpen(false),
    toggle: () => setOpen(!untrack(isOpen)),
    setOpen,
  }
}

export interface UseCopyOptions {
  resetDelay?: MaybeAccessor<number>
  disabled?: MaybeAccessor<boolean>
  onCopy?: (text: string) => void
  onCopyError?: (error: unknown, text: string) => void
}

export interface CopyHandle {
  state: () => CopyState
  copy: () => void
}

export function useCopy(text: MaybeAccessor<string>, options: UseCopyOptions = {}): CopyHandle {
  const [state, setState] = createSignal<CopyState>('idle')
  const controller = untrack(() => new CopyController({
    text: () => read(text),
    disabled: () => Boolean(read(options.disabled)),
    resetDelay: () => read(options.resetDelay) ?? 2000,
    onStateChange: setState,
    onCopy: value => options.onCopy?.(value),
    onCopyError: (error, value) => options.onCopyError?.(error, value),
  }))
  createEffect(() => [read(text), Boolean(read(options.disabled))], () => untrack(() => { controller.sync() }))
  onCleanup(() => controller.dispose())
  return {
    state,
    copy: () => controller.copy(),
  }
}

export function useDebouncedValue<T>(value: () => T, delay: MaybeAccessor<number> = 300): () => T {
  const initial = untrack(value)
  const [debounced, setDebounced] = createSignal({ value: initial })
  const debouncer = new Debouncer<T>(() => read(delay), next => setDebounced({ value: next }))
  let initialized = false
  createEffect(value, current => {
    if (!initialized) {
      initialized = true
      if (Object.is(current, initial)) return
    }
    debouncer.push(current)
  })
  onCleanup(() => debouncer.cancel())
  return () => debounced().value
}

export interface UseHotkeyOptions {
  target?: MaybeAccessor<EventTarget | null | undefined>
  disabled?: MaybeAccessor<boolean>
  preventDefault?: MaybeAccessor<boolean>
  allowInInput?: MaybeAccessor<boolean>
}

export function useHotkey(
  hotkey: MaybeAccessor<string>,
  listener: (event: KeyboardEvent) => void,
  options: UseHotkeyOptions = {},
): void {
  createEffect(
    () => ({
      hotkey: read(hotkey),
      hasTarget: options.target !== undefined,
      target: read(options.target) ?? undefined,
      preventDefault: read(options.preventDefault),
      allowInInput: read(options.allowInInput),
    }),
    config => {
      const target = config.target ?? (config.hasTarget ? untrack(() => read(options.target) ?? undefined) : undefined)
      if (config.hasTarget && !target) return
      return bindHotkey(config.hotkey, event => listener(event), {
        target,
        disabled: () => Boolean(read(options.disabled)),
        preventDefault: config.preventDefault,
        allowInInput: config.allowInInput,
      })
    },
  )
}

export type OutsideTarget = Element | null | undefined
export type OutsideTargets =
  | (() => OutsideTarget | Iterable<OutsideTarget>)
  | readonly (() => OutsideTarget)[]

export interface UseInteractOutsideOptions {
  disabled?: MaybeAccessor<boolean>
}

function resolveTargets(targets: OutsideTargets): Iterable<OutsideTarget> {
  if (typeof targets === 'function') {
    const value = targets()
    if (value == null) return []
    return typeof value === 'object' && Symbol.iterator in value
      ? value as Iterable<OutsideTarget>
      : [value as Element]
  }
  return targets.map(target => target())
}

export function useInteractOutside(
  targets: OutsideTargets,
  listener: (event: PointerEvent) => void,
  options: UseInteractOutsideOptions = {},
): void {
  createEffect(
    () => Boolean(read(options.disabled)),
    disabled => {
      if (disabled) return
      return observeInteractOutside(() => untrack(() => resolveTargets(targets)), event => listener(event))
    },
  )
}

export function useElementSize(target: () => Element | null | undefined): () => ElementSize {
  const [size, setSize] = createSignal<ElementSize>({ width: 0, height: 0 })
  createEffect(target, computed => {
    const element = computed ?? untrack(target)
    if (!element) {
      setSize(prev => prev.width === 0 && prev.height === 0 ? prev : { width: 0, height: 0 })
      return
    }
    return observeElementSize(element, setSize)
  })
  return size
}

export interface AnnouncerHandle {
  announce: (message: string, politeness?: AnnouncementPoliteness) => void
}

export function useAnnouncer(): AnnouncerHandle {
  const announcer = new Announcer()
  onCleanup(() => announcer.dispose())
  return {
    announce: (message, politeness) => announcer.announce(message, politeness),
  }
}
