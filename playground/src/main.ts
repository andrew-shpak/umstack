import { getBySlug } from './registry'
import { renderSidebar } from './views/sidebar'
import { renderComponentPage } from './views/component-page'
import { renderHome } from './views/home'
import { disposePreview } from './previews'

let sidebarEl = document.getElementById('sidebar')!
let mainEl = document.getElementById('main')!

function navigate(slug: string) {
  location.hash = slug
}

let sidebar = renderSidebar(sidebarEl, navigate)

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
route()
