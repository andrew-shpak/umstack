export const reducedMotionQuery = '(prefers-reduced-motion: reduce)'

/**
 * Read and observe a browser media query. Construction is safe during SSR.
 * Subscribe emits the current value immediately and returns a cleanup function.
 */
export function createMediaQuery(query: string, fallback = false) {
  let media: MediaQueryList | undefined
  const getMedia = () => {
    if (typeof window !== 'undefined') media ??= window.matchMedia?.(query)
    return media
  }

  return {
    getSnapshot: () => getMedia()?.matches ?? fallback,
    subscribe(listener: (matches: boolean) => void) {
      const current = getMedia()
      listener(current?.matches ?? fallback)
      if (!current) return () => {}

      const onChange = () => listener(current.matches)
      current.addEventListener('change', onChange)
      return () => current.removeEventListener('change', onChange)
    },
  }
}
