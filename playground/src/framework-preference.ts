export const FRAMEWORK_IDS = [
  'web',
  'remix',
  'react',
  'vue',
  'svelte',
  'solid',
  'angular',
] as const

export type FrameworkId = (typeof FRAMEWORK_IDS)[number]

export const FRAMEWORK_LABELS: Record<FrameworkId, string> = {
  web: 'Web Components',
  remix: 'Remix',
  react: 'React',
  vue: 'Vue',
  svelte: 'Svelte',
  solid: 'Solid',
  angular: 'Angular',
}

const storageKey = 'umstack.playground.framework'
const listeners = new Set<(framework: FrameworkId) => void>()

export function isFrameworkId(value: unknown): value is FrameworkId {
  return typeof value === 'string' && (FRAMEWORK_IDS as readonly string[]).includes(value)
}

function readFramework(): FrameworkId {
  try {
    const saved = typeof localStorage === 'undefined' ? null : localStorage.getItem(storageKey)
    if (isFrameworkId(saved)) return saved
  } catch {
    // Storage can be blocked in private or sandboxed browsing; default to Web Components.
  }
  return 'web'
}

let preferredFramework: FrameworkId = readFramework()

export function getPreferredFramework(): FrameworkId {
  return preferredFramework
}

export function setPreferredFramework(next: FrameworkId): void {
  if (!isFrameworkId(next)) return
  if (preferredFramework === next) return
  preferredFramework = next
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(storageKey, next)
  } catch {
    // Keep in-memory selection working when storage writes are blocked.
  }
  for (const listener of listeners) listener(next)
}

export function subscribeFramework(listener: (framework: FrameworkId) => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** Compute the next tab index for horizontal WAI-ARIA tabs, respecting RTL direction. */
export function nextTabIndex(
  current: number,
  count: number,
  key: string,
  rtl = false,
): number | null {
  if (count <= 0) return null
  if (key === 'Home') return 0
  if (key === 'End') return count - 1
  const forward = rtl ? 'ArrowLeft' : 'ArrowRight'
  const backward = rtl ? 'ArrowRight' : 'ArrowLeft'
  if (key === forward) return (current + 1) % count
  if (key === backward) return (current - 1 + count) % count
  return null
}
