import { getBySlug } from './registry'
import { renderSidebar } from './views/sidebar'
import { renderComponentPage } from './views/component-page'
import { renderHome } from './views/home'
import { disposePreview } from './previews'

let sidebarEl = document.getElementById('sidebar')!
let mainEl = document.getElementById('main')!
let navigationToggle = document.getElementById('navigation-toggle')!
let mobileLayout = window.matchMedia('(max-width: 768px)')
let navigationOpen = false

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
  setNavigationOpen(false, sidebarEl.contains(document.activeElement))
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

  if (entry) {
    sidebar.setActive(slug)
    renderComponentPage(mainEl, entry)
    mainEl.scrollTo(0, 0)
  } else {
    sidebar.setActive(null)
    renderHome(mainEl, navigate)
  }
}

window.addEventListener('hashchange', route)
document.querySelector('.topbar__brand')!.addEventListener('click', () => {
  if (navigationOpen) {
    setNavigationOpen(false)
    mainEl.focus({ preventScroll: true })
  }
})
route()
