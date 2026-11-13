import { categories, registry, type ComponentEntry } from '../registry'
import { el, chevron } from '../ui'

export function renderSidebar(
  container: HTMLElement,
  onSelect: (slug: string) => void,
) {
  let searchInput = el('input', {
    className: 'sidebar__search',
    type: 'text',
    placeholder: 'Search components...',
    'aria-label': 'Search components',
    autocomplete: 'off',
    spellcheck: 'false',
  }) as HTMLInputElement

  let listContainer = el('div', { className: 'sidebar__list' })

  container.append(
    el('div', { className: 'sidebar__search-wrap' }, searchInput),
    listContainer,
  )

  let categoryGroups: {
    header: HTMLElement
    items: HTMLElement
    components: { entry: ComponentEntry; li: HTMLElement }[]
  }[] = []

  for (let cat of categories) {
    let components = registry.filter((c) => c.category === cat)
    if (components.length === 0) continue

    let itemsContainer = el('div', { className: 'sidebar__items', id: `category-${categoryGroups.length}` })
    let items: { entry: ComponentEntry; li: HTMLElement }[] = []

    for (let entry of components) {
      let statusDot = el('span', { className: `sidebar__dot sidebar__dot--${entry.status}` })
      let li = el(
        'a',
        {
          className: 'sidebar__item',
          href: `#${entry.slug}`,
          onClick(e: Event) {
            e.preventDefault()
            onSelect(entry.slug)
          },
        },
        statusDot,
        entry.name,
      )
      items.push({ entry, li })
      itemsContainer.append(li)
    }

    let chev = chevron()
    let header = el(
      'button',
      {
        className: 'sidebar__category',
        type: 'button',
        'aria-expanded': 'true',
        'aria-controls': itemsContainer.id,
        onClick() {
          header.classList.toggle('collapsed')
          header.setAttribute('aria-expanded', String(!header.classList.contains('collapsed')))
        },
      },
      chev,
      cat,
      el('span', { className: 'sidebar__count' }, String(components.length)),
    )

    listContainer.append(header, itemsContainer)
    categoryGroups.push({ header, items: itemsContainer, components: items })
  }

  // Search filtering
  searchInput.addEventListener('input', () => {
    let query = searchInput.value.toLowerCase().trim()

    for (let group of categoryGroups) {
      let visibleCount = 0
      for (let { entry, li } of group.components) {
        let match = !query || entry.name.toLowerCase().includes(query)
        li.style.display = match ? '' : 'none'
        if (match) visibleCount++
      }
      group.header.style.display = visibleCount > 0 ? '' : 'none'
      group.items.style.display = visibleCount > 0 ? '' : 'none'
      // Expand categories while searching
      if (query) {
        group.header.classList.remove('collapsed')
        group.header.setAttribute('aria-expanded', 'true')
      }
    }
  })

  // Escape clears search; the page owns opening/closing mobile navigation.
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.activeElement === searchInput) {
      searchInput.value = ''
      searchInput.dispatchEvent(new Event('input'))
      searchInput.blur()
    }
  })

  return {
    focusSearch() {
      searchInput.focus()
    },
    setActive(slug: string | null) {
      for (let group of categoryGroups) {
        for (let { entry, li } of group.components) {
          li.classList.toggle('active', entry.slug === slug)
          if (entry.slug === slug) li.setAttribute('aria-current', 'page')
          else li.removeAttribute('aria-current')
        }
      }
    },
  }
}
