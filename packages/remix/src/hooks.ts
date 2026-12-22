import { ref } from '@remix-run/component'
import type { Handle, MixValue } from '@remix-run/component'
import {
  Announcer,
  CopyController,
  Debouncer,
  bindHotkey,
  observeElementSize,
  observeInteractOutside,
} from '@umstack/core'
import type { AnnouncementPoliteness, CopyState, ElementSize } from '@umstack/core'

export { useMediaQuery, useReducedMotion } from './media-query.js'

export type HookHandle = Pick<Handle, 'queueTask' | 'signal' | 'update'>

type MaybeAccessor<T> = T | (() => T)

function read<T>(value: MaybeAccessor<T>): T {
  return typeof value === 'function' ? (value as () => T)() : value
}

export interface UseDisclosureOptions {
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

export interface DisclosureResult {
  isOpen: () => boolean
  open: () => void
  close: () => void
  toggle: () => void
  setOpen: (next: boolean) => void
}

/** Call during setup and read `isOpen()` in the render closure. */
export function useDisclosure(handle: HookHandle, options: UseDisclosureOptions = {}): DisclosureResult {
  let opened = Boolean(options.defaultOpen)

  const setOpen = (next: boolean) => {
    const value = Boolean(next)
    if (handle.signal.aborted || opened === value) return
    opened = value
    options.onOpenChange?.(opened)
    void handle.update()
  }

  return {
    isOpen: () => opened,
    open: () => setOpen(true),
    close: () => setOpen(false),
    toggle: () => setOpen(!opened),
    setOpen,
  }
}

export interface UseCopyOptions {
  resetDelay?: MaybeAccessor<number>
  disabled?: MaybeAccessor<boolean>
  onCopy?: (text: string) => void
  onCopyError?: (error: unknown, text: string) => void
}

export interface CopyResult {
  state: () => CopyState
  copy: () => void
}

/** Call during setup, pass changing inputs as accessors, and read `state()` in the render closure. */
export function useCopy(
  handle: HookHandle,
  text: MaybeAccessor<string>,
  options: UseCopyOptions = {},
): CopyResult {
  const controller = new CopyController({
    text: () => read(text),
    disabled: () => Boolean(read(options.disabled)),
    resetDelay: () => read(options.resetDelay) ?? 2000,
    onStateChange: () => {
      if (!handle.signal.aborted) void handle.update()
    },
    onCopy: copiedText => options.onCopy?.(copiedText),
    onCopyError: (error, attemptedText) => options.onCopyError?.(error, attemptedText),
  })

  handle.queueTask(() => {
    const signal = handle.signal
    if (signal.aborted) {
      controller.dispose()
      return
    }
    signal.addEventListener('abort', () => controller.dispose(), { once: true })
  })

  return {
    state: () => controller.sync(false),
    copy: () => {
      if (!handle.signal.aborted) controller.copy()
    },
  }
}

/** Call during setup and read the returned accessor in the render closure. */
export function useDebouncedValue<T>(
  handle: HookHandle,
  value: () => T,
  delay: MaybeAccessor<number> = 300,
): () => T {
  let committed = value()
  let lastSeen = committed

  const debouncer = new Debouncer<T>(
    () => read(delay),
    next => {
      if (handle.signal.aborted || Object.is(committed, next)) return
      committed = next
      void handle.update()
    },
  )

  handle.queueTask(() => {
    const signal = handle.signal
    if (signal.aborted) {
      debouncer.cancel()
      return
    }
    signal.addEventListener('abort', () => debouncer.cancel(), { once: true })
  })

  return () => {
    const next = value()
    if (!Object.is(next, lastSeen)) {
      lastSeen = next
      if (!handle.signal.aborted) {
        handle.queueTask(() => {
          if (!handle.signal.aborted) debouncer.push(lastSeen)
        })
      }
    }
    return committed
  }
}

export interface UseHotkeyOptions {
  target?: EventTarget | null | undefined | (() => EventTarget | null | undefined)
  disabled?: MaybeAccessor<boolean>
  preventDefault?: boolean
  allowInInput?: boolean
}

/** Bind a keyboard shortcut on mount and release it when the component disposes. */
export function useHotkey(
  handle: HookHandle,
  hotkey: string,
  listener: (event: KeyboardEvent) => void,
  options: UseHotkeyOptions = {},
): void {
  handle.queueTask(() => {
    const signal = handle.signal
    if (signal.aborted) return

    const target = typeof options.target === 'function' ? options.target() : options.target
    const stop = bindHotkey(
      hotkey,
      event => {
        if (!signal.aborted) listener(event)
      },
      {
        target: target ?? undefined,
        disabled: options.disabled === undefined ? undefined : () => Boolean(read(options.disabled)),
        preventDefault: options.preventDefault,
        allowInInput: options.allowInInput,
      },
    )
    signal.addEventListener('abort', stop, { once: true })
  })
}

export type ElementTargets =
  | Element
  | null
  | undefined
  | Iterable<Element | null | undefined>
  | (() => Element | null | undefined | Iterable<Element | null | undefined>)

export interface UseInteractOutsideOptions {
  disabled?: MaybeAccessor<boolean>
}

function normalizeTargets(targets: ElementTargets): Iterable<Element | null | undefined> {
  const value = typeof targets === 'function' ? targets() : targets
  if (value == null) return []
  if (typeof Element !== 'undefined' && value instanceof Element) return [value]
  if (Symbol.iterator in Object(value)) return value as Iterable<Element | null | undefined>
  return [value as Element]
}

/** Run `listener` on a completed pointer press outside all given elements. */
export function useInteractOutside(
  handle: HookHandle,
  targets: ElementTargets,
  listener: (event: PointerEvent) => void,
  options: UseInteractOutsideOptions = {},
): void {
  handle.queueTask(() => {
    const signal = handle.signal
    if (signal.aborted) return

    const stop = observeInteractOutside(
      () => normalizeTargets(targets),
      event => {
        if (signal.aborted || read(options.disabled)) return
        listener(event)
      },
    )
    signal.addEventListener('abort', stop, { once: true })
  })
}

export interface ElementSizeResult {
  size: () => ElementSize
  mix: MixValue<Element>
}

/** Measure an element via `mix` or a target accessor, updating when its border-box size changes. */
export function useElementSize(
  handle: HookHandle,
  target?: Element | null | undefined | (() => Element | null | undefined),
): ElementSizeResult {
  let current: ElementSize = { width: 0, height: 0 }

  const observe = (element: Element, localSignal?: AbortSignal) => {
    const handleSignal = handle.signal
    if (handleSignal.aborted || localSignal?.aborted) return

    const stop = observeElementSize(element, next => {
      if (handleSignal.aborted || localSignal?.aborted) return
      if (current.width === next.width && current.height === next.height) return
      current = next
      void handle.update()
    })

    const cleanup = () => {
      stop()
      localSignal?.removeEventListener('abort', cleanup)
      handleSignal.removeEventListener('abort', cleanup)
    }
    localSignal?.addEventListener('abort', cleanup, { once: true })
    handleSignal.addEventListener('abort', cleanup, { once: true })
  }

  if (target !== undefined) {
    handle.queueTask(() => {
      if (handle.signal.aborted) return
      const element = typeof target === 'function' ? target() : target
      if (element) observe(element)
    })
  }

  const measureMix = ref((node: Element, signal: AbortSignal) => {
    observe(node, signal)
  })

  return {
    size: () => current,
    mix: measureMix,
  }
}

export interface AnnouncerResult {
  announce: (message: string, politeness?: AnnouncementPoliteness) => void
}

/** Announce status updates to assistive technologies and remove the live region on unmount. */
export function useAnnouncer(handle: HookHandle): AnnouncerResult {
  let announcer: Announcer | undefined
  const dispose = () => {
    announcer?.dispose()
    announcer = undefined
  }

  handle.queueTask(() => {
    const signal = handle.signal
    if (signal.aborted) {
      dispose()
      return
    }
    signal.addEventListener('abort', dispose, { once: true })
  })

  return {
    announce: (message: string, politeness: AnnouncementPoliteness = 'polite') => {
      if (handle.signal.aborted || typeof document === 'undefined') return
      announcer ??= new Announcer()
      announcer.announce(message, politeness)
    },
  }
}
