import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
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

export interface UseDisclosureOptions {
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

export interface DisclosureResult {
  isOpen: boolean
  open: () => void
  close: () => void
  toggle: () => void
  setOpen: (next: boolean | ((previous: boolean) => boolean)) => void
}

export function useDisclosure(options?: UseDisclosureOptions): DisclosureResult {
  const initial = Boolean(options?.defaultOpen)
  const [isOpen, setIsOpen] = useState(initial)
  const openRef = useRef(initial)
  const onOpenChangeRef = useRef(options?.onOpenChange)

  useEffect(() => {
    onOpenChangeRef.current = options?.onOpenChange
  })

  const setOpen = useCallback((next: boolean | ((previous: boolean) => boolean)) => {
    const resolved = typeof next === 'function' ? next(openRef.current) : next
    if (resolved === openRef.current) return
    openRef.current = resolved
    setIsOpen(resolved)
    onOpenChangeRef.current?.(resolved)
  }, [])

  const open = useCallback(() => setOpen(true), [setOpen])
  const close = useCallback(() => setOpen(false), [setOpen])
  const toggle = useCallback(() => setOpen(previous => !previous), [setOpen])

  return { isOpen, open, close, toggle, setOpen }
}

export interface UseCopyOptions {
  resetDelay?: number
  disabled?: boolean
  onCopy?: (text: string) => void
  onCopyError?: (error: unknown, text: string) => void
}

export interface CopyResult {
  state: CopyState
  copy: () => void
}

export function useCopy(text: string, options?: UseCopyOptions): CopyResult {
  const [state, setState] = useState<CopyState>('idle')
  const latestRef = useRef({ text, options })
  const controllerRef = useRef<CopyController | undefined>(undefined)

  useEffect(() => {
    latestRef.current = { text, options }
    controllerRef.current?.sync()
  })

  useEffect(() => {
    const controller = new CopyController({
      text: () => latestRef.current.text,
      disabled: () => Boolean(latestRef.current.options?.disabled),
      resetDelay: () => latestRef.current.options?.resetDelay ?? 2000,
      onStateChange: setState,
      onCopy: copied => latestRef.current.options?.onCopy?.(copied),
      onCopyError: (error, copied) => latestRef.current.options?.onCopyError?.(error, copied),
    })
    controllerRef.current = controller
    return () => {
      controller.dispose()
      controllerRef.current = undefined
    }
  }, [])

  const copy = useCallback(() => {
    controllerRef.current?.copy()
  }, [])

  return { state, copy }
}

export function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value)
  const delayRef = useRef(delay)
  const debouncerRef = useRef<Debouncer<T> | undefined>(undefined)
  const valueRef = useRef(value)
  const mountedRef = useRef(false)

  useEffect(() => {
    delayRef.current = delay
  })

  useEffect(() => {
    const debouncer = new Debouncer<T>(() => delayRef.current, setDebounced)
    debouncerRef.current = debouncer
    return () => {
      debouncer.cancel()
      debouncerRef.current = undefined
    }
  }, [])

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true
      valueRef.current = value
      return
    }
    if (Object.is(valueRef.current, value)) return
    valueRef.current = value
    debouncerRef.current?.push(value)
  }, [value])

  return debounced
}

export interface UseHotkeyOptions {
  target?: EventTarget | RefObject<EventTarget | null> | null
  disabled?: boolean
  preventDefault?: boolean
  allowInInput?: boolean
}

export function useHotkey(
  hotkey: string,
  listener: (event: KeyboardEvent) => void,
  options?: UseHotkeyOptions,
): void {
  const listenerRef = useRef(listener)
  const disabledRef = useRef(Boolean(options?.disabled))

  useEffect(() => {
    listenerRef.current = listener
    disabledRef.current = Boolean(options?.disabled)
  })

  const targetOption = options?.target
  const preventDefault = options?.preventDefault
  const allowInInput = options?.allowInInput

  useEffect(() => {
    const target = targetOption && 'current' in targetOption
      ? targetOption.current ?? undefined
      : targetOption ?? undefined
    if (targetOption !== undefined && !target) return
    return bindHotkey(hotkey, event => listenerRef.current(event), {
      target,
      disabled: () => disabledRef.current,
      preventDefault,
      allowInInput,
    })
  }, [hotkey, targetOption, preventDefault, allowInInput])
}

export type InteractOutsideTarget = RefObject<Element | null> | Element | null | undefined

export interface UseInteractOutsideOptions {
  disabled?: boolean
}

export function useInteractOutside(
  targets: readonly InteractOutsideTarget[],
  listener: (event: PointerEvent) => void,
  options?: UseInteractOutsideOptions,
): void {
  const targetsRef = useRef(targets)
  const listenerRef = useRef(listener)

  useEffect(() => {
    targetsRef.current = targets
    listenerRef.current = listener
  })

  const disabled = Boolean(options?.disabled)

  useEffect(() => {
    if (disabled) return
    return observeInteractOutside(
      () => targetsRef.current.map(target => (target && 'current' in target ? target.current : target)),
      event => listenerRef.current(event),
    )
  }, [disabled])
}

export interface ElementSizeResult<T extends Element = HTMLElement> extends ElementSize {
  ref: (node: T | null) => (() => void) | void
}

export function useElementSize<T extends Element = HTMLElement>(): ElementSizeResult<T> {
  const [size, setSize] = useState<ElementSize>({ width: 0, height: 0 })

  const ref = useCallback((node: T | null) => {
    if (!node) return
    const stop = observeElementSize(node, setSize)
    return () => {
      stop()
    }
  }, [])

  return { ref, width: size.width, height: size.height }
}

export interface AnnouncerResult {
  announce: (message: string, politeness?: AnnouncementPoliteness) => void
}

export function useAnnouncer(): AnnouncerResult {
  const announcerRef = useRef<Announcer | undefined>(undefined)

  useEffect(() => {
    const announcer = new Announcer()
    announcerRef.current = announcer
    return () => {
      announcer.dispose()
      announcerRef.current = undefined
    }
  }, [])

  const announce = useCallback((message: string, politeness?: AnnouncementPoliteness) => {
    announcerRef.current?.announce(message, politeness)
  }, [])

  return { announce }
}
