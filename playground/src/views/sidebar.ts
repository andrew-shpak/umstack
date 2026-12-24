import { categories, registry, type ComponentEntry } from '../registry'
import { catalogUk } from '../catalog-uk'
import { categoryLabel, t } from '../i18n'
import { el, chevron, clear } from '../ui'
import { buildSearchIndex, scoreSearchItem, type SearchIndexItem } from '../shell-search'
import { SidebarState } from '../shell-sidebar-state'
import './sidebar.css'

const searchIndexBySlug = new Map<string, SearchIndexItem<ComponentEntry>>(
  buildSearchIndex(registry, catalogUk).map((item) => [item.entry.slug, item]),
)

export interface SidebarHandle {
  dispose: () => void
  getQuery: () => string
  focusSearch: () => void
  setActive: (slug: string | null, options?: { scroll?: boolean }) => void
}

export function renderSidebar(
  container: HTMLElement,
  state: SidebarState = new SidebarState(),
): SidebarHandle {
  clear(container)
  const searchInput = el('input', {
    className: 'sidebar__search',
    type: 'search',
    placeholder: t('nav.searchPlaceholder'),
    'aria-label': t('nav.search'),
    autocomplete: 'off',
    spellcheck: 'false',
  }) as HTMLInputElement
  searchInput.value = state.query

  const listContainer = el('div', { className: 'sidebar__list' })
  const noResults = el('p', { className: 'sidebar__empty', role: 'status' })
  container.append(el('div', { className: 'sidebar__search-wrap' }, searchInput), listContainer, noResults)

  const filterCollapsed = new Set<string>()
  const categoryGroups: {
    category: string
    header: HTMLButtonElement
    countEl: HTMLSpanElement
    items: HTMLElement
    components: { entry: ComponentEntry; li: HTMLAnchorElement; searchItem: SearchIndexItem<ComponentEntry> }[]
  }[] = []

  function syncCategoryExpanded(group: (typeof categoryGroups)[number], hasQuery: boolean) {
    const collapsed = hasQuery ? filterCollapsed.has(group.category) : state.isCollapsed(group.category, '')
    group.header.classList.toggle('collapsed', collapsed)
    group.header.setAttribute('aria-expanded', String(!collapsed))
  }

  for (const category of categories) {
    const components = registry.filter((entry) => entry.category === category)
    if (components.length === 0) continue
    const itemsContainer = el('div', { className: 'sidebar__items', id: `category-${categoryGroups.length}` })
    const items: { entry: ComponentEntry; li: HTMLAnchorElement; searchItem: SearchIndexItem<ComponentEntry> }[] = []

    for (const entry of components) {
      const statusDot = el('span', { className: `sidebar__dot sidebar__dot--${entry.status}`, 'aria-hidden': 'true' })
      const li = el('a', {
        className: 'sidebar__item',
        href: `#${entry.slug}`,
      }, statusDot, entry.name) as HTMLAnchorElement
      const searchItem = searchIndexBySlug.get(entry.slug) ?? buildSearchIndex([entry], catalogUk)[0]!
      items.push({ entry, li, searchItem })
      itemsContainer.append(li)
    }

    const countEl = el('span', { className: 'sidebar__count' }, String(components.length)) as HTMLSpanElement
    const header = el('button', {
      className: 'sidebar__category',
      type: 'button',
      'aria-expanded': 'true',
      'aria-controls': itemsContainer.id,
      onClick() {
        const hasQuery = searchInput.value.trim().length > 0
        if (hasQuery) {
          if (!filterCollapsed.delete(category)) filterCollapsed.add(category)
        } else {
          state.toggleCategory(category)
        }
        syncCategoryExpanded(group, hasQuery)
      },
    }, chevron(), categoryLabel(category), countEl) as HTMLButtonElement

    const group = { category, header, countEl, items: itemsContainer, components: items }
    syncCategoryExpanded(group, state.query.trim().length > 0)
    listContainer.append(header, itemsContainer)
    categoryGroups.push(group)
  }

  let lastQuery = state.query.trim()

  function filter() {
    state.query = searchInput.value
    const query = searchInput.value.trim()
    const hasQuery = query.length > 0
    if (query !== lastQuery) {
      filterCollapsed.clear()
      lastQuery = query
    }

    let total = 0
    for (const group of categoryGroups) {
      let visibleCount = 0
      for (const { li, searchItem } of group.components) {
        const match = !hasQuery || scoreSearchItem(searchItem, query) > 0
        li.hidden = !match
        // Keep hidden independent of the stylesheet's flex display declaration.
        li.style.display = match ? '' : 'none'
        if (match) visibleCount++
      }
      group.header.style.display = visibleCount > 0 ? '' : 'none'
      group.items.style.display = visibleCount > 0 ? '' : 'none'
      group.countEl.textContent = hasQuery
        ? `${visibleCount}/${group.components.length}`
        : String(group.components.length)
      syncCategoryExpanded(group, hasQuery)
      total += visibleCount
    }
    const status = total === 0 ? t('nav.noResults') : ''
    if (noResults.textContent !== status) noResults.textContent = status
  }

  function onSearchKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape' && searchInput.value.length > 0) {
      event.preventDefault()
      event.stopPropagation()
      searchInput.value = ''
      filter()
    }
  }

  function onScroll() {
    state.scrollTop = container.scrollTop
  }

  searchInput.addEventListener('input', filter)
  searchInput.addEventListener('keydown', onSearchKeyDown)
  container.addEventListener('scroll', onScroll, { passive: true })
  filter()
  container.scrollTop = state.scrollTop

  return {
    dispose() {
      state.scrollTop = container.scrollTop
      searchInput.removeEventListener('input', filter)
      searchInput.removeEventListener('keydown', onSearchKeyDown)
      container.removeEventListener('scroll', onScroll)
    },
    getQuery() {
      return searchInput.value
    },
    focusSearch() {
      searchInput.focus()
    },
    setActive(slug: string | null, options?: { scroll?: boolean }) {
      let activeLink: HTMLAnchorElement | null = null
      let activeGroupCollapsed = false

      for (const group of categoryGroups) {
        let groupHasActive = false
        for (const { entry, li } of group.components) {
          const isActive = entry.slug === slug
          li.classList.toggle('active', isActive)
          if (isActive) {
            li.setAttribute('aria-current', 'page')
            activeLink = li
            groupHasActive = true
          } else {
            li.removeAttribute('aria-current')
          }
        }
        group.header.toggleAttribute('data-has-active', groupHasActive)
        if (groupHasActive) {
          activeGroupCollapsed = group.header.classList.contains('collapsed')
        }
      }

      if (
        options?.scroll &&
        activeLink &&
        !activeLink.hidden &&
        !activeGroupCollapsed &&
        !container.inert &&
        typeof activeLink.scrollIntoView === 'function'
      ) {
        activeLink.scrollIntoView({ block: 'nearest' })
        state.scrollTop = container.scrollTop
      }
    },
  }
}
