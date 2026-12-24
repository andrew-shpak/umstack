export type ThemePreference = 'system' | 'light' | 'dark'
export type ResolvedTheme = 'light' | 'dark'

const storageKey = 'umstack.playground.theme'
const themeColors: Record<ResolvedTheme, string> = {
  light: '#f6f4f0',
  dark: '#11100f',
}
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)')
const listeners = new Set<() => void>()

function isTheme(value: unknown): value is ThemePreference {
  return value === 'system' || value === 'light' || value === 'dark'
}

function readTheme(): ThemePreference {
  try {
    const saved = localStorage.getItem(storageKey)
    if (isTheme(saved)) return saved
  } catch {
    // Browser privacy settings may disable persistence; controls still work.
  }
  return 'system'
}

let preference = readTheme()

function notify() {
  for (const listener of listeners) listener()
}

export function getResolvedTheme(): ResolvedTheme {
  return preference === 'system' ? (systemTheme.matches ? 'dark' : 'light') : preference
}

function applyTheme() {
  const resolved = getResolvedTheme()
  const root = document.documentElement
  root.dataset.theme = resolved
  root.classList.toggle('dark', resolved === 'dark')
  root.classList.toggle('light', resolved === 'light')
  root.style.colorScheme = resolved
  const themeColorMeta = typeof document.querySelector === 'function'
    ? document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    : null
  if (themeColorMeta) {
    themeColorMeta.content = themeColors[resolved]
  }
}

export function getTheme(): ThemePreference {
  return preference
}

export function setTheme(next: ThemePreference) {
  if (!isTheme(next)) return
  preference = next
  try {
    localStorage.setItem(storageKey, next)
  } catch {
    // Applying a theme never depends on localStorage being available.
  }
  applyTheme()
  notify()
}

export function subscribeTheme(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

systemTheme.addEventListener('change', () => {
  if (preference === 'system') {
    applyTheme()
    notify()
  }
})

if (typeof window.addEventListener === 'function') {
  window.addEventListener('storage', (event) => {
    if (event.key !== storageKey) return
    const next: ThemePreference = isTheme(event.newValue) ? event.newValue : 'system'
    if (next === preference) return
    preference = next
    applyTheme()
    notify()
  })
}

applyTheme()
