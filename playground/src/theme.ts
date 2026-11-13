export type ThemePreference = 'system' | 'light' | 'dark'

const storageKey = 'umstack.playground.theme'
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)')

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

function applyTheme() {
  const resolved = preference === 'system' ? (systemTheme.matches ? 'dark' : 'light') : preference
  const root = document.documentElement
  root.dataset.theme = resolved
  root.classList.toggle('dark', resolved === 'dark')
  root.classList.toggle('light', resolved === 'light')
  root.style.colorScheme = resolved
}

export function getTheme(): ThemePreference {
  return preference
}

export function setTheme(next: ThemePreference) {
  preference = next
  try {
    localStorage.setItem(storageKey, next)
  } catch {
    // Applying a theme never depends on localStorage being available.
  }
  applyTheme()
}

systemTheme.addEventListener('change', () => {
  if (preference === 'system') applyTheme()
})

applyTheme()
