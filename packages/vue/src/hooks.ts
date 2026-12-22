import {
  computed,
  onMounted,
  onUnmounted,
  readonly,
  ref,
  shallowRef,
  toValue,
  unref,
  watch,
} from 'vue'
import type { MaybeRef, MaybeRefOrGetter, Ref, WatchStopHandle } from 'vue'
import {
  Announcer,
  CopyController,
  Debouncer,
  bindHotkey,
  createMediaQuery,
  observeElementSize,
  observeInteractOutside,
  reducedMotionQuery,
} from '@umstack/core'
import type { AnnouncementPoliteness, CopyState, ElementSize } from '@umstack/core'

export type { AnnouncementPoliteness, CopyState, ElementSize }

export interface UseDisclosureOptions {
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

export interface UseDisclosureReturn {
  isOpen: Readonly<Ref<boolean>>
  open: () => void
  close: () => void
  toggle: () => void
  setOpen: (value: boolean) => void
}

export interface UseCopyOptions {
  resetDelay?: MaybeRefOrGetter<number | undefined>
  disabled?: MaybeRefOrGetter<boolean | undefined>
  onCopy?: (text: string) => void
  onCopyError?: (error: unknown, text: string) => void
}

export interface UseCopyReturn {
  state: Readonly<Ref<CopyState>>
  copy: () => void
}

export interface UseHotkeyOptions {
  target?: MaybeRefOrGetter<EventTarget | null | undefined>
  disabled?: MaybeRefOrGetter<boolean | undefined>
  preventDefault?: MaybeRefOrGetter<boolean | undefined>
  allowInInput?: MaybeRefOrGetter<boolean | undefined>
}

export type InteractOutsideTarget =
  | MaybeRefOrGetter<Element | null | undefined>
  | MaybeRefOrGetter<Iterable<MaybeRefOrGetter<Element | null | undefined>> | null | undefined>

export interface UseInteractOutsideOptions {
  disabled?: MaybeRefOrGetter<boolean | undefined>
}

export interface UseElementSizeReturn {
  width: Readonly<Ref<number>>
  height: Readonly<Ref<number>>
}

/** Call in setup to observe a media query while the component is mounted. */
export function useMediaQuery(query: MaybeRefOrGetter<string>, fallback = false): Readonly<Ref<boolean>> {
  const matches = ref(fallback)
  let stopWatch: WatchStopHandle | undefined
  let stopQuery: (() => void) | undefined
  onMounted(() => {
    stopWatch = watch(
      () => toValue(query),
      next => {
        stopQuery?.()
        stopQuery = createMediaQuery(next, fallback).subscribe(value => { matches.value = value })
      },
      { immediate: true },
    )
  })
  onUnmounted(() => {
    stopWatch?.()
    stopWatch = undefined
    stopQuery?.()
    stopQuery = undefined
  })
  return readonly(matches)
}

export function useReducedMotion(): Readonly<Ref<boolean>> {
  return useMediaQuery(reducedMotionQuery, true)
}

export function useDisclosure(options: UseDisclosureOptions = {}): UseDisclosureReturn {
  // Plain copy for the actions, so an effect that opens the disclosure does not track it.
  let current = Boolean(options.defaultOpen)
  const state = ref(current)
  const setOpen = (next: boolean) => {
    const value = Boolean(next)
    if (current === value) return
    current = value
    state.value = value
    options.onOpenChange?.(value)
  }
  return {
    isOpen: readonly(state),
    open: () => setOpen(true),
    close: () => setOpen(false),
    toggle: () => setOpen(!current),
    setOpen,
  }
}

export function useCopy(text: MaybeRefOrGetter<string>, options: UseCopyOptions = {}): UseCopyReturn {
  const state = ref<CopyState>('idle')
  let controller: CopyController | undefined
  let stopWatch: WatchStopHandle | undefined
  onMounted(() => {
    controller = new CopyController({
      text: () => toValue(text),
      disabled: () => Boolean(toValue(options.disabled)),
      resetDelay: () => toValue(options.resetDelay) ?? 2000,
      onStateChange: next => { state.value = next },
      onCopy: copied => options.onCopy?.(copied),
      onCopyError: (error, attempted) => options.onCopyError?.(error, attempted),
    })
    stopWatch = watch(
      () => [toValue(text), Boolean(toValue(options.disabled))] as const,
      () => { controller?.sync() },
    )
  })
  onUnmounted(() => {
    stopWatch?.()
    stopWatch = undefined
    controller?.dispose()
    controller = undefined
  })
  return {
    state: readonly(state),
    copy: () => { controller?.copy() },
  }
}

export function useDebouncedValue<T>(
  value: MaybeRefOrGetter<T>,
  delay: MaybeRefOrGetter<number> = 300,
): Readonly<Ref<T>> {
  const debounced = shallowRef<T>(toValue(value))
  let debouncer: Debouncer<T> | undefined
  let stopWatch: WatchStopHandle | undefined
  onMounted(() => {
    debounced.value = toValue(value)
    debouncer = new Debouncer<T>(
      () => toValue(delay),
      next => { debounced.value = next },
    )
    stopWatch = watch(
      () => toValue(value),
      next => { debouncer?.push(next) },
      { flush: 'sync' },
    )
  })
  onUnmounted(() => {
    stopWatch?.()
    stopWatch = undefined
    debouncer?.cancel()
    debouncer = undefined
  })
  return computed(() => debounced.value)
}

export function useHotkey(
  hotkey: MaybeRefOrGetter<string>,
  listener: MaybeRef<(event: KeyboardEvent) => void>,
  options: UseHotkeyOptions = {},
): void {
  const hasCustomTarget = options.target !== undefined
  let stopWatch: WatchStopHandle | undefined
  let unbind: (() => void) | undefined
  onMounted(() => {
    stopWatch = watch(
      () => [
        toValue(hotkey),
        hasCustomTarget ? toValue(options.target) : undefined,
        toValue(options.preventDefault),
        toValue(options.allowInInput),
      ] as const,
      ([currentHotkey, currentTarget, preventDefault, allowInInput]) => {
        unbind?.()
        unbind = undefined
        if (hasCustomTarget && !currentTarget) return
        unbind = bindHotkey(
          currentHotkey,
          event => { unref(listener)(event) },
          {
            target: currentTarget ?? undefined,
            disabled: () => Boolean(toValue(options.disabled)),
            preventDefault,
            allowInInput,
          },
        )
      },
      { immediate: true },
    )
  })
  onUnmounted(() => {
    stopWatch?.()
    stopWatch = undefined
    unbind?.()
    unbind = undefined
  })
}

function resolveElements(targets: InteractOutsideTarget): Element[] {
  const value = toValue(targets)
  if (!value) return []
  if (typeof Element !== 'undefined' && value instanceof Element) return [value]
  const elements: Element[] = []
  for (const item of value as Iterable<MaybeRefOrGetter<Element | null | undefined>>) {
    const element = toValue(item)
    if (typeof Element !== 'undefined' && element instanceof Element) elements.push(element)
  }
  return elements
}

export function useInteractOutside(
  targets: InteractOutsideTarget,
  listener: MaybeRef<(event: PointerEvent) => void>,
  options: UseInteractOutsideOptions = {},
): void {
  let stopWatch: WatchStopHandle | undefined
  let stopObserve: (() => void) | undefined
  onMounted(() => {
    stopWatch = watch(
      () => Boolean(toValue(options.disabled)),
      disabled => {
        stopObserve?.()
        stopObserve = undefined
        if (disabled) return
        stopObserve = observeInteractOutside(
          () => resolveElements(targets),
          event => { unref(listener)(event) },
        )
      },
      { immediate: true },
    )
  })
  onUnmounted(() => {
    stopWatch?.()
    stopWatch = undefined
    stopObserve?.()
    stopObserve = undefined
  })
}

export function useElementSize(target: MaybeRefOrGetter<Element | null | undefined>): UseElementSizeReturn {
  const width = ref(0)
  const height = ref(0)
  let stopWatch: WatchStopHandle | undefined
  let stopObserver: (() => void) | undefined
  onMounted(() => {
    stopWatch = watch(
      () => toValue(target),
      element => {
        stopObserver?.()
        stopObserver = undefined
        if (!element) {
          width.value = 0
          height.value = 0
          return
        }
        stopObserver = observeElementSize(element, size => {
          width.value = size.width
          height.value = size.height
        })
      },
      { immediate: true },
    )
  })
  onUnmounted(() => {
    stopWatch?.()
    stopWatch = undefined
    stopObserver?.()
    stopObserver = undefined
  })
  return {
    width: readonly(width),
    height: readonly(height),
  }
}

export interface UseAnnouncerReturn {
  announce: (message: string, politeness?: AnnouncementPoliteness) => void
}

export function useAnnouncer(): UseAnnouncerReturn {
  let announcer: Announcer | undefined
  onMounted(() => {
    announcer = new Announcer()
  })
  onUnmounted(() => {
    announcer?.dispose()
    announcer = undefined
  })
  return {
    announce: (message, politeness) => { announcer?.announce(message, politeness) },
  }
}
