import { getBySlug } from './registry'
import { renderSidebar } from './views/sidebar'
import { renderComponentPage } from './views/component-page'
import { renderHome } from './views/home'
import { gettingStartedLabel, renderGettingStarted } from './views/getting-started'
import { disposePreview } from './previews'
import { getLocale, setLocale, subscribeLocale, t, type Locale } from './i18n'
import { getTheme, setTheme, type ThemePreference } from './theme'
import { el } from './ui'

let sidebarEl = document.getElementById('sidebar')!
let mainEl = document.getElementById('main')!
let navigationToggle = document.getElementById('navigation-toggle')!
let mobileLayout = window.matchMedia('(max-width: 768px)')
let navigationOpen = false
let settingsEl = document.getElementById('playground-settings')!
// A responsive display:none rule can blur the sidebar before matchMedia fires.
let lastFocusedElement: EventTarget | null = document.activeElement
document.addEventListener('focusin', event => { lastFocusedElement = event.target })
setLocale(getLocale())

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
  }, ...(['system', 'light', 'dark'] as const).map(value =>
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
  const searchHint = document.querySelector('.topbar__hint')
  if (searchHint) searchHint.textContent = t('nav.searchHint')
  const skipLink = document.getElementById('skip-link')
  if (skipLink) skipLink.textContent = t('nav.skipToContent')
  if (activeId === language.id || activeId === theme.id) document.getElementById(activeId)?.focus()
}

function setNavigationOpen(open: boolean, restoreFocus = false) {
  navigationOpen = open && mobileLayout.matches
  document.body.toggleAttribute('data-navigation-open', navigationOpen)
  navigationToggle.setAttribute('aria-expanded', String(navigationOpen))
  sidebarEl.inert = mobileLayout.matches && !navigationOpen
  if (restoreFocus && mobileLayout.matches) navigationToggle.focus()
}

navigationToggle.addEventListener('click', () => {
  setNavigationOpen(!navigationOpen)
  if (navigationOpen) sidebar.focusSearch()
})
mobileLayout.addEventListener('change', () => {
  setNavigationOpen(false, lastFocusedElement instanceof Node && sidebarEl.contains(lastFocusedElement))
})
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && navigationOpen) {
    setNavigationOpen(false, true)
    return
  }
  const target = event.target
  if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey &&
      !(target instanceof HTMLElement && target.closest('input, textarea, select, [contenteditable="true"]'))) {
    event.preventDefault()
    setNavigationOpen(true)
    sidebar.focusSearch()
  }
})

function navigate(slug: string) {
  location.hash = slug
  if (navigationOpen) {
    setNavigationOpen(false)
    mainEl.focus({ preventScroll: true })
  }
}

let sidebar = renderSidebar(sidebarEl, navigate)
setNavigationOpen(false)

function route() {
  disposePreview()
  let slug = location.hash.slice(1)
  let entry = slug ? getBySlug(slug) : null
  document.title = `${entry ? `${entry.name} — ` : ''}${t('app.title')}`

  if (slug === 'getting-started') {
    document.title = `${gettingStartedLabel()} — umstack`
    sidebar.setActive(null)
    renderGettingStarted(mainEl)
    mainEl.scrollTo(0, 0)
  } else if (entry) {
    sidebar.setActive(slug)
    renderComponentPage(mainEl, entry)
    mainEl.scrollTo(0, 0)
  } else {
    sidebar.setActive(null)
    renderHome(mainEl, navigate)
  }
}

subscribeLocale(() => {
  const query = sidebar.getQuery()
  sidebar.dispose()
  sidebar = renderSidebar(sidebarEl, navigate, query)
  renderSettings()
  route()
  setNavigationOpen(navigationOpen)
})

window.addEventListener('hashchange', route)
document.getElementById('skip-link')?.addEventListener('click', (event) => {
  event.preventDefault()
  setNavigationOpen(false)
  mainEl.focus()
})
document.querySelector('.topbar__brand')!.addEventListener('click', () => {
  if (navigationOpen) {
    setNavigationOpen(false)
    mainEl.focus({ preventScroll: true })
  }
})
renderSettings()
route()
