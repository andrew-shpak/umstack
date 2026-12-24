import { getBySlug } from './registry'
import { renderSidebar } from './views/sidebar'
import { renderComponentPage } from './views/component-page'
import { renderHome } from './views/home'
import { gettingStartedLabel, renderGettingStarted } from './views/getting-started'
import { renderNotFound } from './views/not-found'
import { createSearchDialog } from './views/search-dialog'
import { disposePreview } from './previews'
import { getLocale, setLocale, subscribeLocale, t, type Locale } from './i18n'
import { getTheme, setTheme, subscribeTheme, type ThemePreference } from './theme'
import { el } from './ui'
import { formatDocumentTitle, parseRoute } from './shell-routing'
import { ScrollMemory } from './shell-scroll'
import { SidebarState } from './shell-sidebar-state'
import './views/shell.css'

const topbarEl = document.getElementById('topbar')!
const sidebarEl = document.getElementById('sidebar')!
const mainEl = document.getElementById('main')!
const navigationToggle = document.getElementById('navigation-toggle')!
const navBackdrop = document.getElementById('nav-backdrop')!
const searchTrigger = document.getElementById('search-trigger')!
const routeAnnouncer = document.getElementById('route-announcer')!
const settingsEl = document.getElementById('playground-settings')!
const mobileLayout = window.matchMedia('(max-width: 768px)')

const isApplePlatform = /(Mac|iPhone|iPad|iPod)/i.test(navigator.platform || navigator.userAgent)
const scrollMemory = new ScrollMemory({ storage: safeSessionStorage() })
const sidebarState = new SidebarState()

let navigationOpen = false
let activeScrollKey: string | null = null
let isRouting = false
// A responsive display:none rule can blur the sidebar before matchMedia fires.
let lastFocusedElement: EventTarget | null = document.activeElement
document.addEventListener('focusin', (event) => {
  lastFocusedElement = event.target
})
setLocale(getLocale())

function safeSessionStorage(): Storage | null {
  try {
    return window.sessionStorage
  } catch {
    return null
  }
}

function readHistoryScrollKey(): string | null {
  const state = history.state as { scrollKey?: unknown } | null
  return typeof state?.scrollKey === 'string' ? state.scrollKey : null
}

function writeHistoryScrollKey(scrollKey: string) {
  try {
    const current = history.state && typeof history.state === 'object' ? history.state : {}
    history.replaceState({ ...current, scrollKey }, '')
  } catch {
    // Ignore history API restrictions in opaque origins.
  }
}

function syncTopbarOffset() {
  const bottom = Math.max(0, Math.round(topbarEl.getBoundingClientRect().bottom))
  document.documentElement.style.setProperty('--topbar-h', `${bottom}px`)
}

function openSearchDialog(initialQuery?: string) {
  if (navigationOpen) setNavigationOpen(false)
  searchDialog.open(initialQuery)
}

const searchDialog = createSearchDialog({
  onSelect(slug) {
    const nextHash = `#${slug}`
    if (location.hash === nextHash) {
      focusRoute()
      return
    }
    location.hash = nextHash
  },
  fallbackFocus: () => searchTrigger,
})

function renderSettings() {
  const activeId = document.activeElement?.id
  const language = el('select', {
    id: 'playground-language',
    className: 'playground-setting__select',
    onChange(event: Event) {
      setLocale((event.target as HTMLSelectElement).value as Locale)
    },
  }, el('option', { value: 'en', lang: 'en' }, 'English'), el('option', { value: 'uk', lang: 'uk' }, 'Українська')) as HTMLSelectElement
  language.value = getLocale()

  const theme = el('select', {
    id: 'playground-theme',
    className: 'playground-setting__select',
    onChange(event: Event) {
      setTheme((event.target as HTMLSelectElement).value as ThemePreference)
    },
  }, ...(['system', 'light', 'dark'] as const).map((value) =>
    el('option', { value }, t(`theme.${value}`)),
  )) as HTMLSelectElement
  theme.value = getTheme()

  settingsEl.replaceChildren(
    el('label', { className: 'playground-setting', for: language.id },
      el('span', { className: 'playground-setting__label' }, t('settings.language')), language),
    el('label', { className: 'playground-setting', for: theme.id },
      el('span', { className: 'playground-setting__label' }, t('settings.theme')), theme),
  )
  navigationToggle.textContent = t('nav.components')
  sidebarEl.setAttribute('aria-label', t('nav.components'))
  const searchLabel = searchTrigger.querySelector('.topbar__search-label')
  if (searchLabel) searchLabel.textContent = t('search.trigger')
  const searchKbd = searchTrigger.querySelector('.topbar__search-kbd')
  if (searchKbd) searchKbd.textContent = isApplePlatform ? '⌘K' : 'Ctrl K'
  const skipLink = document.getElementById('skip-link')
  if (skipLink) skipLink.textContent = t('nav.skipToContent')
  if (activeId === language.id || activeId === theme.id) document.getElementById(activeId)?.focus()
}

function setNavigationOpen(open: boolean, restoreFocus = false) {
  navigationOpen = open && mobileLayout.matches
  if (navigationOpen) syncTopbarOffset()
  document.body.toggleAttribute('data-navigation-open', navigationOpen)
  navigationToggle.setAttribute('aria-expanded', String(navigationOpen))
  sidebarEl.inert = mobileLayout.matches && !navigationOpen
  mainEl.inert = navigationOpen
  navBackdrop.hidden = !navigationOpen
  if (restoreFocus && mobileLayout.matches) navigationToggle.focus()
}

searchTrigger.addEventListener('click', () => {
  openSearchDialog()
})

navigationToggle.addEventListener('click', () => {
  setNavigationOpen(!navigationOpen)
  if (navigationOpen) sidebar.focusSearch()
})

navBackdrop.addEventListener('click', () => {
  if (navigationOpen) setNavigationOpen(false, true)
})

mobileLayout.addEventListener('change', () => {
  setNavigationOpen(false, lastFocusedElement instanceof Node && sidebarEl.contains(lastFocusedElement))
})

window.addEventListener('resize', () => {
  if (navigationOpen) syncTopbarOffset()
})

document.addEventListener('keydown', (event) => {
  if ((event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey &&
      (event.key.toLowerCase() === 'k' || event.code === 'KeyK')) {
    event.preventDefault()
    if (searchDialog.isOpen()) searchDialog.close()
    else openSearchDialog()
    return
  }

  if (searchDialog.isOpen()) return

  if (event.key === 'Escape' && navigationOpen) {
    setNavigationOpen(false, true)
    return
  }

  const target = event.target
  if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey &&
      !(target instanceof HTMLElement && target.closest('input, textarea, select, [contenteditable="true"], dialog[open]'))) {
    event.preventDefault()
    setNavigationOpen(true)
    sidebar.focusSearch()
  }
})

function focusRoute() {
  setNavigationOpen(false)
  mainEl.focus({ preventScroll: true })
}

function followCurrentRoute(event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
  const link = event.target instanceof Element ? event.target.closest('a') : null
  if (link?.hash !== location.hash) return

  event.preventDefault()
  focusRoute()
}

let sidebar = renderSidebar(sidebarEl, sidebarState)
setNavigationOpen(false)

mainEl.addEventListener('scroll', () => {
  if (!isRouting && activeScrollKey) {
    scrollMemory.record(activeScrollKey, mainEl.scrollTop)
  }
}, { passive: true })
// Covers reloads and tab closes; route changes persist through enter().
window.addEventListener('pagehide', () => scrollMemory.persist())

function announceRoute(label: string) {
  routeAnnouncer.textContent = ''
  routeAnnouncer.textContent = t('nav.routeChanged', { title: label })
}

function route(options: { announce?: boolean; preserveScroll?: boolean; scrollSidebar?: boolean } = {}) {
  const { announce = false, preserveScroll = false, scrollSidebar = true } = options
  const preservedTop = mainEl.scrollTop

  if (!preserveScroll && activeScrollKey) {
    scrollMemory.record(activeScrollKey, mainEl.scrollTop)
  }

  isRouting = true
  try {
    disposePreview()
    const parsed = parseRoute(location.hash, (slug) => getBySlug(slug) !== undefined)
    const entry = parsed.kind === 'component' ? getBySlug(parsed.slug) : undefined

    let targetScrollTop = preservedTop
    // A section link applies to a new visit, not to Back/Forward, reloads or language changes.
    let isNewVisit = false
    if (!preserveScroll) {
      const existingKey = readHistoryScrollKey()
      const scrollEntry = scrollMemory.enter(existingKey)
      activeScrollKey = scrollEntry.key
      if (!scrollEntry.isRestored || existingKey !== scrollEntry.key) {
        writeHistoryScrollKey(scrollEntry.key)
      }
      targetScrollTop = scrollEntry.restoredTop
      isNewVisit = !scrollEntry.isRestored
    }

    document.title = formatDocumentTitle(parsed, {
      appTitle: t('app.title'),
      gettingStarted: gettingStartedLabel(),
      notFound: t('notFound.title'),
      componentName: entry?.name,
    })

    let announcedTitle = t('app.title')
    if (parsed.kind === 'getting-started') {
      announcedTitle = gettingStartedLabel()
      sidebar.setActive(null)
      renderGettingStarted(mainEl)
    } else if (parsed.kind === 'component' && entry) {
      announcedTitle = entry.name
      sidebar.setActive(entry.slug, { scroll: scrollSidebar })
      renderComponentPage(mainEl, entry, isNewVisit ? parsed.section : undefined)
    } else if (parsed.kind === 'not-found') {
      announcedTitle = `${t('notFound.title')} #${parsed.slug}`
      sidebar.setActive(null)
      renderNotFound(mainEl, {
        slug: parsed.slug,
        onOpenSearch: openSearchDialog,
      })
    } else {
      sidebar.setActive(null)
      renderHome(mainEl, { onOpenSearch: openSearchDialog })
    }

    mainEl.scrollTo({ top: targetScrollTop, left: 0, behavior: 'instant' })
    if (announce) announceRoute(announcedTitle)
  } finally {
    isRouting = false
  }
}

subscribeLocale(() => {
  sidebar.dispose()
  sidebar = renderSidebar(sidebarEl, sidebarState)
  searchDialog.updateLocale()
  renderSettings()
  route({ announce: false, preserveScroll: true, scrollSidebar: false })
  setNavigationOpen(navigationOpen)
})

subscribeTheme(() => {
  const themeSelect = document.getElementById('playground-theme') as HTMLSelectElement | null
  if (themeSelect && themeSelect.value !== getTheme()) {
    themeSelect.value = getTheme()
  }
})

window.addEventListener('hashchange', () => {
  route({ announce: true, preserveScroll: false, scrollSidebar: true })
  focusRoute()
})
sidebarEl.addEventListener('click', followCurrentRoute)
document.querySelector<HTMLAnchorElement>('.topbar__brand')!.addEventListener('click', followCurrentRoute)
document.getElementById('skip-link')?.addEventListener('click', (event) => {
  event.preventDefault()
  setNavigationOpen(false)
  mainEl.focus()
})
renderSettings()
route({ announce: false, preserveScroll: false, scrollSidebar: true })
